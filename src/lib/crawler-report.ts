// 관리자 "검색 로봇 방문" 카드의 집계 (GET /api/admin/crawlers — src/components/AdminCrawlerCard.tsx)
//
// 재료: 미들웨어가 서비스 출력에 남긴 줄 "crawler-visit <검색엔진> <경로> <IP>" (src/lib/crawler-visit.ts).
//       서버 journal 에 쌓이고, 사이트 서비스 계정이 `journalctl -u eloan` 으로 읽을 수 있다 (2026-12-18 서버에서 확인).
// 진짜 로봇만: user-agent 는 누구나 흉내 낼 수 있어서, IP 를 거꾸로 찾은 이름이 그 검색엔진 도메인일 때만 "진짜"로 센다.
//       색인이 안 되는 원인을 가리는 근거라(로봇이 글까지 오나) 사칭 요청이 섞이면 안 된다. IP 는 화면에 내보내지 않는다.
// 위쪽은 순수 함수(테스트: scripts/ops/crawler-visit.test.ts), 아래쪽이 서버에서 journal·DNS 를 읽는 부분.

import { spawn } from "node:child_process";
import { reverse } from "node:dns/promises";
import { createInterface } from "node:readline";
import { bearerToken, isAdminToken } from "./admin-token";
import { CRAWLER_LOG_MARK, CRAWLER_PREFETCH_MARK } from "./crawler-visit";
import { kstDay } from "./shop-views";

export const CRAWLER_REPORT_DAYS = 14;
const SERVICE_UNIT = "eloan"; // systemd 서비스 이름 (.github/workflows/deploy.yml)
const CACHE_MS = 10 * 60_000;
const MAX_IPS_TO_VERIFY = 300; // 로봇 IP 종류는 보통 수십 개 — 사칭이 몰려도 DNS 조회가 끝없이 늘지 않게
const DNS_TIMEOUT_MS = 3000;
const RECENT_COUNT = 15;

// 검색엔진 → 화면 이름, 진짜 로봇의 IP 역방향 이름 끝 (각 검색엔진 공식 안내 기준)
export const CRAWLER_ENGINES = {
  naver: { name: "네이버", hostSuffixes: [".naver.com"] },
  google: { name: "구글", hostSuffixes: [".googlebot.com", ".google.com"] },
  bing: { name: "Bing", hostSuffixes: [".search.msn.com"] },
  daum: { name: "다음", hostSuffixes: [".daum.net", ".kakao.com"] },
} as const;
export type CrawlerEngine = keyof typeof CRAWLER_ENGINES;
const ENGINES = Object.keys(CRAWLER_ENGINES) as CrawlerEngine[];
const isEngine = (s: string): s is CrawlerEngine => s in CRAWLER_ENGINES;

// 구역 = 경로 첫 마디. 글 구역(posts)은 "서로 다른 글 몇 편을 읽었나"도 센다
const AREAS: readonly { key: string; name: string; test: (path: string) => boolean; posts?: boolean }[] = [
  { key: "shop", name: "쇼핑 글", test: (p) => /^\/shop\/[^/]+$/.test(p) && p !== "/shop/rss.xml", posts: true },
  { key: "info", name: "생활글", test: (p) => /^\/info\/[^/]+$/.test(p), posts: true },
  { key: "blog", name: "블로그 글", test: (p) => /^\/blog\/[^/]+$/.test(p), posts: true },
  { key: "lists", name: "글 목록 (/shop·/info·/blog)", test: (p) => /^\/(shop|info|blog)(\/page\/\d+)?\/?$/.test(p) },
  { key: "picks", name: "주소모음", test: (p) => p === "/picks" || p.startsWith("/picks/") },
  { key: "feeds", name: "robots.txt·사이트맵·RSS", test: (p) => /^\/(robots\.txt|sitemap\.xml|rss\.xml|shop\/rss\.xml)$/.test(p) },
  { key: "home", name: "홈", test: (p) => p === "/" },
];
const OTHER_AREA = { key: "other", name: "그 밖" };

/** prefetch = 페이지를 읽은 것이 아니라 링크를 미리 받는 요청 (방문 수에서 뺀다 — crawler-visit.ts) */
export type CrawlerVisit = { at: number; engine: CrawlerEngine; path: string; ip: string; prefetch?: boolean };

/** journal 한 줄(-o short-iso: "<시각> <호스트> <프로세스>: crawler-visit <검색엔진> <경로> <IP> [prefetch]") → 방문. 다른 줄은 null */
export function parseJournalLine(line: string): CrawlerVisit | null {
  const words = line.trim().split(/\s+/);
  const i = words.indexOf(CRAWLER_LOG_MARK);
  if (i < 1 || words.length < i + 4) return null;
  const at = Date.parse(words[0]);
  const engine = words[i + 1];
  if (!Number.isFinite(at) || !isEngine(engine)) return null;
  const visit: CrawlerVisit = { at, engine, path: words[i + 2], ip: words[i + 3] };
  return words[i + 4] === CRAWLER_PREFETCH_MARK ? { ...visit, prefetch: true } : visit;
}

/** IP 를 거꾸로 찾은 이름들 중 하나라도 그 검색엔진 도메인이면 진짜 */
export function isEngineHost(engine: CrawlerEngine, hostnames: readonly string[]): boolean {
  return hostnames.some((h) => {
    const host = h.toLowerCase().replace(/\.$/, "");
    return CRAWLER_ENGINES[engine].hostSuffixes.some((s) => host.endsWith(s));
  });
}

/** 진짜 여부를 가릴 열쇠 (같은 IP 라도 검색엔진마다 따로 확인) */
export const verifyKey = (engine: CrawlerEngine, ip: string) => `${engine} ${ip}`;

export type CrawlerReport = {
  measuredAt: string;
  days: number;
  ok: true;
  /** 가장 오래된 기록 시각 (없으면 null) — "언제부터 쌓였나" */
  since: string | null;
  engines: { engine: CrawlerEngine; name: string; real: number; unverified: number; lastRealAt: string | null }[];
  /** 진짜 네이버 로봇이 구역별로 읽은 횟수 · 글 구역은 서로 다른 글 수 */
  naverAreas: { key: string; name: string; visits: number; posts: number | null }[];
  /** 날짜(한국시간)별 진짜 로봇 방문 수, 최근 날짜가 위 */
  byDay: { day: string; counts: Record<CrawlerEngine, number> }[];
  /** 진짜 네이버 로봇 최근 방문 (경로만) */
  naverRecent: { at: string; path: string }[];
  /** 진짜 네이버 로봇의 미리받기 요청 수 — 위 숫자들에는 들어 있지 않다 */
  naverPrefetch: number;
  /** 확인하지 못한 IP 종류 수 (상한을 넘겨 조회하지 않음) */
  skippedIps: number;
};
export type CrawlerReportResult = CrawlerReport | { measuredAt: string; ok: false; error: string };

const iso = (ms: number) => new Date(ms).toISOString();

export function buildCrawlerReport(visits: readonly CrawlerVisit[], realKeys: ReadonlySet<string>, now: number, skippedIps = 0): CrawlerReport {
  const isReal = (v: CrawlerVisit) => realKeys.has(verifyKey(v.engine, v.ip));
  // 미리받기 요청은 "읽은 페이지"가 아니라서 방문 수·구역·날짜·최근 방문 어디에도 넣지 않고 따로 센다
  const pageViews = visits.filter((v) => !v.prefetch);
  const real = pageViews.filter(isReal);
  const naverPrefetch = visits.filter((v) => v.prefetch && v.engine === "naver" && isReal(v)).length;

  const engines = ENGINES.map((engine) => {
    const all = pageViews.filter((v) => v.engine === engine);
    const mine = real.filter((v) => v.engine === engine);
    const last = mine.reduce((m, v) => Math.max(m, v.at), 0);
    return { engine, name: CRAWLER_ENGINES[engine].name, real: mine.length, unverified: all.length - mine.length, lastRealAt: last ? iso(last) : null };
  });

  const naver = real.filter((v) => v.engine === "naver");
  const naverAreas = [...AREAS, { ...OTHER_AREA, test: (p: string) => !AREAS.some((a) => a.test(p)), posts: false }].map((a) => {
    const hits = naver.filter((v) => a.test(v.path));
    return { key: a.key, name: a.name, visits: hits.length, posts: a.posts ? new Set(hits.map((v) => v.path)).size : null };
  });

  const days = new Map<string, Record<CrawlerEngine, number>>();
  for (const v of real) {
    const day = kstDay(new Date(v.at));
    const row = days.get(day) ?? { naver: 0, google: 0, bing: 0, daum: 0 };
    row[v.engine]++;
    days.set(day, row);
  }
  const byDay = [...days].map(([day, counts]) => ({ day, counts })).sort((a, b) => b.day.localeCompare(a.day));

  const naverRecent = [...naver].sort((a, b) => b.at - a.at).slice(0, RECENT_COUNT).map((v) => ({ at: iso(v.at), path: v.path }));
  const first = visits.reduce((m, v) => Math.min(m, v.at), Infinity);
  return {
    measuredAt: iso(now),
    days: CRAWLER_REPORT_DAYS,
    ok: true,
    since: Number.isFinite(first) ? iso(first) : null,
    engines,
    naverAreas,
    byDay,
    naverRecent,
    naverPrefetch,
    skippedIps,
  };
}

// ---------- 서버에서 읽기 ----------

export type CrawlerDeps = {
  now: () => number;
  /** 최근 N일 서비스 출력 줄 전부 (로봇 줄이 아닌 것도 섞여 있다) */
  readLines: (days: number) => AsyncIterable<string>;
  /** IP → 역방향 이름들 (없거나 실패하면 빈 배열) */
  reverseDns: (ip: string) => Promise<string[]>;
};

// journalctl 출력을 한 줄씩 (통째로 메모리에 올리지 않는다 — 서비스 메모리 256MB)
async function* journalLines(days: number): AsyncIterable<string> {
  const child = spawn("journalctl", ["-u", SERVICE_UNIT, "--no-pager", "-q", "-o", "short-iso", "--since", `-${days}days`], {
    stdio: ["ignore", "pipe", "ignore"],
  });
  const failed = new Promise<never>((_, reject) => child.once("error", (e) => reject(new Error(`journalctl 실행 실패: ${e.message}`))));
  failed.catch(() => undefined); // 아래 반복이 먼저 끝나도 처리 안 된 거절로 남지 않게
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  try {
    for (;;) {
      const next = await Promise.race([lines.next(), failed]);
      if (next.done) return;
      yield next.value;
    }
  } finally {
    child.kill();
  }
}

const reverseWithTimeout = (ip: string): Promise<string[]> =>
  Promise.race([reverse(ip).catch(() => [] as string[]), new Promise<string[]>((r) => setTimeout(() => r([]), DNS_TIMEOUT_MS))]);

export const defaultCrawlerDeps = (): CrawlerDeps => ({ now: Date.now, readLines: journalLines, reverseDns: reverseWithTimeout });

export async function loadCrawlerReport(deps: CrawlerDeps): Promise<CrawlerReportResult> {
  try {
    const visits: CrawlerVisit[] = [];
    for await (const line of deps.readLines(CRAWLER_REPORT_DAYS)) {
      if (!line.includes(CRAWLER_LOG_MARK)) continue;
      const v = parseJournalLine(line);
      if (v) visits.push(v);
    }
    // 진짜 확인: (검색엔진, IP) 종류마다 한 번. 많이 온 것부터, 상한까지만
    const counts = new Map<string, { engine: CrawlerEngine; ip: string; n: number }>();
    for (const v of visits) {
      if (v.ip === "-") continue;
      const key = verifyKey(v.engine, v.ip);
      const c = counts.get(key) ?? { engine: v.engine, ip: v.ip, n: 0 };
      c.n++;
      counts.set(key, c);
    }
    const targets = [...counts.values()].sort((a, b) => b.n - a.n);
    const checked = targets.slice(0, MAX_IPS_TO_VERIFY);
    const real = new Set<string>();
    const BATCH = 10;
    for (let i = 0; i < checked.length; i += BATCH) {
      await Promise.all(
        checked.slice(i, i + BATCH).map(async (t) => {
          if (isEngineHost(t.engine, await deps.reverseDns(t.ip))) real.add(verifyKey(t.engine, t.ip));
        }),
      );
    }
    return buildCrawlerReport(visits, real, deps.now(), targets.length - checked.length);
  } catch (e) {
    return { measuredAt: iso(deps.now()), ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

// 10분 캐시 (journal 14일치를 매번 다시 읽지 않게). 실패한 결과는 캐시하지 않는다
export function createCrawlerReporter(deps: CrawlerDeps, ttlMs = CACHE_MS) {
  let cached: { at: number; report: CrawlerReportResult } | null = null;
  let inflight: Promise<CrawlerReportResult> | null = null;
  return async function get(opts: { fresh?: boolean } = {}): Promise<CrawlerReportResult> {
    if (!opts.fresh && cached && deps.now() - cached.at < ttlMs) return cached.report;
    inflight ??= loadCrawlerReport(deps)
      .then((report) => {
        cached = report.ok ? { at: deps.now(), report } : null;
        return report;
      })
      .finally(() => {
        inflight = null;
      });
    return inflight;
  };
}

// ---------- GET /api/admin/crawlers ----------

export type CrawlerApiDeps = { isAdmin: (token: string) => Promise<boolean>; getReport: (opts: { fresh: boolean }) => Promise<CrawlerReportResult> };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export async function handleCrawlerRequest(req: Request, deps: CrawlerApiDeps): Promise<Response> {
  const token = bearerToken(req.headers.get("authorization"));
  if (!token || !(await deps.isAdmin(token))) return json({ error: "관리자만 볼 수 있어요 — 다시 로그인해 주세요" }, 403);
  return json(await deps.getReport({ fresh: new URL(req.url).searchParams.get("fresh") === "1" }));
}

let defaultReporter: ReturnType<typeof createCrawlerReporter> | null = null;
export const defaultCrawlerApiDeps = (): CrawlerApiDeps => ({
  isAdmin: isAdminToken,
  getReport: (opts) => (defaultReporter ??= createCrawlerReporter(defaultCrawlerDeps()))(opts),
});
