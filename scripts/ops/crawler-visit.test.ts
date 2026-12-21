// 검색 로봇 방문 기록 회귀 테스트 (2026-12-18: 네이버가 쇼핑·생활글을 색인하지 않는데 로봇이 오는지 알 길이 없었음)
//  - 검색 로봇만 한 줄 남기고 사람(앱 안 브라우저 포함)은 남기지 않는다
//  - 줄 모양은 관리자 화면 집계(src/lib/crawler-report.ts)가 읽는 모양과 같아야 한다
//  - 관리자 "검색 로봇 방문" 카드는 IP 로 확인한 진짜 로봇만 센다 (사칭 요청이 섞이면 원인 판단이 틀어짐)
//  - 없앤 경로 판별(isGonePath)이 /rss.xml 같은 살아 있는 주소를 410 으로 만들지 않는다
//  실행: npm run test:shop (이 파일만: npx tsx --tsconfig tsconfig.json scripts/ops/crawler-visit.test.ts)

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CRAWLER_LOG_MARK, clientIp, crawlerName, crawlerVisitLine, isPrefetchRequest } from "../../src/lib/crawler-visit";
import { buildCrawlerReport, createCrawlerReporter, handleCrawlerRequest, isEngineHost, loadCrawlerReport, parseJournalLine, verifyKey, type CrawlerDeps } from "../../src/lib/crawler-report";
import { GONE_PREFIXES, isGonePath } from "../../src/lib/removed-routes.mjs";

const ROOT = join(__dirname, "..", "..");
let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  ✓ ${name}`);
}
async function atest(name: string, fn: () => Promise<void>) {
  await fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

const YETI = "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)";
const YETI_MOBILE =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 (compatible; Yeti/1.1; +https://naver.me/spd)";
const GOOGLEBOT =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const BINGBOT = "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0 Safari/537.36";
const DAUM = "Mozilla/5.0 (compatible; Daum/4.1; +http://cs.daum.net/faq/15/4118.html?faqId=28966)";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const NAVER_APP = `${IPHONE.replace(" Safari/604.1", "")} NAVER(inapp; search; 2000; 12.10.3; 15PRO)`;
const DAUM_APP = `${IPHONE} DaumApps/7.5.0 DaumDevice/mobile`;

test("검색 로봇 이름: 네이버(PC·모바일)·구글·Bing·다음", () => {
  assert.equal(crawlerName(YETI), "naver");
  assert.equal(crawlerName(YETI_MOBILE), "naver");
  assert.equal(crawlerName(GOOGLEBOT), "google");
  assert.equal(crawlerName(BINGBOT), "bing");
  assert.equal(crawlerName(DAUM), "daum");
});

test("사람은 남기지 않는다 (일반 브라우저, 네이버앱·다음앱 안 브라우저, 빈 값)", () => {
  for (const ua of [IPHONE, NAVER_APP, DAUM_APP, "", null, undefined]) {
    assert.equal(crawlerName(ua), null, String(ua));
    assert.equal(crawlerVisitLine({ userAgent: ua, pathname: "/shop" }), null, String(ua));
  }
});

test("기록 줄: 표시 · 검색엔진 · 경로 · IP 네 낱말", () => {
  const line = crawlerVisitLine({ userAgent: YETI, pathname: "/info/20261203-0d9154", forwardedFor: "110.93.150.10, 10.0.0.1" });
  assert.equal(line, `${CRAWLER_LOG_MARK} naver /info/20261203-0d9154 110.93.150.10`);
  assert.equal(line!.split(" ").length, 4);
});

test("경로에 빈칸·줄바꿈이 있어도 한 낱말, 너무 길면 자른다", () => {
  const line = crawlerVisitLine({ userAgent: YETI, pathname: "/picks/a b\nc" })!;
  assert.equal(line.split(" ").length, 4);
  assert.ok(!line.includes("\n"));
  const long = crawlerVisitLine({ userAgent: YETI, pathname: "/" + "x".repeat(500) })!;
  assert.ok(long.split(" ")[2].length <= 200);
});

// 2026-12-18: 네이버 로봇이 주소모음 한 쪽을 읽을 때 메뉴 주소(/, /shop, /info, /blog, /login)가 같은 분에 묶음으로 찍혀
// "목록까지는 온다"로 잘못 읽었다 → 링크 미리받기 요청은 줄 끝에 표시하고 방문 수에서 뺀다
// Next 가 rsc 머리말·_rsc 주소를 미들웨어 전에 지워서 그것만 보면 표시가 안 붙었다 → 브라우저의 sec-fetch-dest 로 가른다
test("미리받기 요청(화면 안 스크립트가 받아 가는 요청)은 줄 끝에 prefetch 표시가 붙고, 집계가 따로 읽는다", () => {
  const h = (init: Record<string, string>) => new Headers(init);
  const q = (s: string) => new URLSearchParams(s);
  assert.equal(isPrefetchRequest(h({}), q("")), false, "브라우저가 아닌 수집기(머리말 없음)는 방문");
  assert.equal(isPrefetchRequest(h({ "sec-fetch-dest": "document" }), q("")), false, "주소를 직접 연 것은 방문");
  assert.equal(isPrefetchRequest(h({ "sec-fetch-dest": "empty" }), q("")), true);
  assert.equal(isPrefetchRequest(h({ rsc: "1" }), q("")), true);
  assert.equal(isPrefetchRequest(h({ "next-router-prefetch": "1" }), q("")), true);
  assert.equal(isPrefetchRequest(h({}), q("_rsc=1a2b3")), true);
  assert.equal(isPrefetchRequest(h({ accept: "*/*" }), q("page=2")), false);

  const line = crawlerVisitLine({ userAgent: YETI, pathname: "/info", forwardedFor: "110.93.150.10", prefetch: true })!;
  assert.equal(line, `${CRAWLER_LOG_MARK} naver /info 110.93.150.10 prefetch`);
  assert.equal(parseJournalLine(`2026-12-18T17:25:02+0900 host node[1]: ${line}`)?.prefetch, true);
  assert.equal(parseJournalLine(`2026-12-18T17:25:02+0900 host node[1]: ${CRAWLER_LOG_MARK} naver /info 110.93.150.10`)?.prefetch, undefined);
  assert.match(readFileSync(join(ROOT, "src", "middleware.ts"), "utf8"), /prefetch: isPrefetchRequest\(req\.headers, req\.nextUrl\.searchParams\)/);
});

test("집계: 미리받기는 방문 수·구역·최근 방문에서 빠지고 건수만 따로, 목록 2쪽부터도 '글 목록'", () => {
  const ip = "110.93.150.7";
  const at = Date.parse("2026-12-19T00:00:00+0900");
  const v = (path: string, prefetch?: boolean) => ({ at, engine: "naver" as const, path, ip, prefetch });
  const r = buildCrawlerReport(
    [v("/picks/ai/chatgpt"), v("/info", true), v("/shop", true), v("/login", true), v("/info/page/2"), v("/shop/page/3")],
    new Set([verifyKey("naver", ip)]),
    at,
  );
  const area = Object.fromEntries(r.naverAreas.map((a) => [a.key, a.visits]));
  assert.deepEqual(area, { shop: 0, info: 0, blog: 0, lists: 2, picks: 1, feeds: 0, home: 0, other: 0 });
  assert.equal(r.engines.find((e) => e.engine === "naver")!.real, 3);
  assert.equal(r.naverPrefetch, 3);
  assert.deepEqual(r.naverRecent.map((x) => x.path).sort(), ["/info/page/2", "/picks/ai/chatgpt", "/shop/page/3"]);
  assert.deepEqual(r.byDay.map((d) => d.counts.naver), [3]);
});

test("IP: 넘겨받은 값이 없거나 IP 모양이 아니면 '-' (기록 줄에 엉뚱한 글자가 못 들어감)", () => {
  assert.equal(clientIp(null, null), "-");
  assert.equal(clientIp("", "125.209.235.1"), "125.209.235.1");
  assert.equal(clientIp("2001:db8::1", null), "2001:db8::1");
  assert.equal(clientIp("1.2.3.4 crawler-visit naver /fake", null), "-");
  // nginx 가 x-forwarded-for 를 안 넘기면 Next 가 127.0.0.1 로 채운다 → x-real-ip, 그것도 없으면 '-'
  assert.equal(clientIp("127.0.0.1", "66.249.66.1"), "66.249.66.1");
  assert.equal(clientIp("127.0.0.1", null), "-");
  assert.equal(clientIp("::1", ""), "-");
});

test("없앤 경로 판별: 앞부분이 같은 살아 있는 주소는 410 이 아니다", () => {
  for (const p of GONE_PREFIXES) {
    assert.equal(isGonePath(p), true, p);
    assert.equal(isGonePath(`${p}/abc`), true, p);
  }
  for (const p of ["/", "/rss.xml", "/robots.txt", "/sitemap.xml", "/shop", "/shop/rss.xml", "/info/abc", "/picks/ai/chatgpt", "/blog", "/api/shop/notion-sync"]) {
    assert.equal(isGonePath(p), false, p);
  }
});

test("미들웨어가 로봇 줄을 남기고, 페이지 응답은 건드리지 않는다", () => {
  const mw = readFileSync(join(ROOT, "src", "middleware.ts"), "utf8");
  assert.match(mw, /crawlerVisitLine\(/);
  assert.match(mw, /return NextResponse\.next\(\);/);
  // 페이지용 matcher: 빌드 파일·API·그림은 빼고 robots.txt·sitemap.xml·rss.xml 은 포함
  const pages = mw.match(/"(\/\(\(\?!.*)",/)?.[1].replace(/\\\\/g, "\\");
  assert.ok(pages, "페이지용 matcher 가 있어야 함");
  const re = new RegExp(`^${pages}$`);
  for (const p of ["/", "/shop", "/info/abc", "/picks/ai/chatgpt", "/robots.txt", "/sitemap.xml", "/rss.xml", "/shop/rss.xml"]) assert.ok(re.test(p), p);
  for (const p of ["/_next/static/chunks/a.js", "/api/shop/revalidate", "/img/picks/a.png", "/favicon.ico", "/icon.png"]) assert.ok(!re.test(p), p);
});

// ─── 관리자 "검색 로봇 방문" 카드 집계 (src/lib/crawler-report.ts) ───────────────
const J = (time: string, rest: string) => `${time} yoorimint-303219 node[812]: ${rest}`;
const NAVER_IP = "110.93.150.7";
const FAKE_IP = "203.0.113.9";
const GOOGLE_IP = "66.249.66.1";
const JOURNAL = [
  J("2026-12-18T17:25:01+0900", ` ✓ Ready in 37ms`),
  J("2026-12-18T17:25:02+0900", `crawler-visit naver /robots.txt ${NAVER_IP}`),
  J("2026-12-18T17:25:03+0900", `crawler-visit naver /shop/20261118-13e803 ${NAVER_IP}`),
  J("2026-12-18T23:59:00+0900", `crawler-visit naver /shop/20261118-13e803 ${NAVER_IP}`),
  J("2026-12-19T00:01:00+0900", `crawler-visit naver /info/20261203-0d9154 ${NAVER_IP}`),
  J("2026-12-19T00:02:00+0900", `crawler-visit naver /picks/ai/chatgpt ${NAVER_IP}`),
  J("2026-12-19T00:03:00+0900", `crawler-visit naver /shop ${NAVER_IP}`),
  J("2026-12-19T00:04:00+0900", `crawler-visit naver /shop/rss.xml ${NAVER_IP}`),
  J("2026-12-19T01:00:00+0900", `crawler-visit naver /shop/20261117-fee6cf ${FAKE_IP}`), // 이름만 네이버
  J("2026-12-19T01:01:00+0900", `crawler-visit naver /blog/abc -`), // IP 를 못 받은 줄
  J("2026-12-19T02:00:00+0900", `crawler-visit google /picks ${GOOGLE_IP}`),
  J("2026-12-19T02:00:01+0900", `crawler-visit yahoo /picks ${GOOGLE_IP}`), // 모르는 검색엔진
];
const HOSTS: Record<string, string[]> = {
  [NAVER_IP]: ["crawl.110-93-150-7.web.naver.com"],
  [GOOGLE_IP]: ["crawl-66-249-66-1.googlebot.com."],
  [FAKE_IP]: ["host.fake-naver.com.example.net"],
};
const NOW = Date.parse("2026-12-19T03:00:00+0900");
const deps = (lines: string[], calls: string[] = []): CrawlerDeps => ({
  now: () => NOW,
  readLines: async function* () {
    yield* lines;
  },
  reverseDns: async (ip) => {
    calls.push(ip);
    return HOSTS[ip] ?? [];
  },
});

test("journal 줄 읽기: 로봇 줄만, 모르는 검색엔진·다른 줄은 버린다", () => {
  const v = parseJournalLine(JOURNAL[1]);
  assert.deepEqual(v, { at: Date.parse("2026-12-18T17:25:02+0900"), engine: "naver", path: "/robots.txt", ip: NAVER_IP });
  assert.equal(parseJournalLine(JOURNAL[0]), null);
  assert.equal(parseJournalLine(JOURNAL[JOURNAL.length - 1]), null);
  assert.equal(parseJournalLine(""), null);
  // 미들웨어가 남기는 줄을 그대로 읽을 수 있어야 한다 (두 파일이 어긋나면 화면이 0건이 됨)
  const line = crawlerVisitLine({ userAgent: YETI, pathname: "/info/x", forwardedFor: NAVER_IP })!;
  assert.deepEqual(parseJournalLine(J("2026-12-18T17:25:02+0900", line)), { at: Date.parse("2026-12-18T17:25:02+0900"), engine: "naver", path: "/info/x", ip: NAVER_IP });
});

test("진짜 로봇 판별: IP 역방향 이름의 끝이 그 검색엔진 도메인일 때만", () => {
  assert.equal(isEngineHost("naver", ["crawl.110-93-150-7.web.naver.com"]), true);
  assert.equal(isEngineHost("google", ["crawl-66-249-66-1.googlebot.com."]), true);
  assert.equal(isEngineHost("naver", ["naver.com.evil.example"]), false);
  assert.equal(isEngineHost("naver", ["fakenaver.com"]), false);
  assert.equal(isEngineHost("naver", ["crawl-66-249-66-1.googlebot.com"]), false);
  assert.equal(isEngineHost("naver", []), false);
});

// 비동기 테스트 (집계는 journal·DNS 를 기다린다 — 여기서는 가짜로 넣음)
async function main() {
  await atest("집계: 진짜 네이버 로봇만 세고, 사칭·IP 없는 줄은 '확인 안 됨'", async () => {
    const r = await loadCrawlerReport(deps(JOURNAL));
    assert.ok(r.ok);
    const naver = r.engines.find((e) => e.engine === "naver")!;
    assert.deepEqual([naver.real, naver.unverified], [7, 2]);
    assert.equal(naver.lastRealAt, new Date("2026-12-19T00:04:00+0900").toISOString());
    assert.deepEqual(r.engines.find((e) => e.engine === "google"), { engine: "google", name: "구글", real: 1, unverified: 0, lastRealAt: new Date("2026-12-19T02:00:00+0900").toISOString() });
    const area = Object.fromEntries(r.naverAreas.map((a) => [a.key, [a.visits, a.posts]]));
    // 쇼핑 글: 같은 글 2번 = 2번·1편 (사칭이 읽은 다른 글은 안 셈). /shop 목록·/shop/rss.xml 은 글이 아니다
    assert.deepEqual(area, { shop: [2, 1], info: [1, 1], blog: [0, 0], lists: [1, null], picks: [1, null], feeds: [2, null], home: [0, null], other: [0, null] });
    // 날짜는 한국시간, 최근 날짜가 위
    assert.deepEqual(r.byDay, [
      { day: "2026-12-19", counts: { naver: 4, google: 1, bing: 0, daum: 0 } },
      { day: "2026-12-18", counts: { naver: 3, google: 0, bing: 0, daum: 0 } },
    ]);
    assert.equal(r.naverRecent[0].path, "/shop/rss.xml");
    assert.equal(r.naverRecent.length, 7);
    assert.equal(r.since, new Date("2026-12-18T17:25:02+0900").toISOString());
    // 화면에 나가는 결과에 IP 가 없어야 한다
    for (const ip of [NAVER_IP, FAKE_IP, GOOGLE_IP]) assert.ok(!JSON.stringify(r).includes(ip), ip);
  });

  await atest("IP 확인은 (검색엔진, IP) 종류마다 한 번, 기록이 없으면 0건", async () => {
    const calls: string[] = [];
    await loadCrawlerReport(deps(JOURNAL, calls));
    assert.deepEqual([...calls].sort(), [NAVER_IP, FAKE_IP, GOOGLE_IP].sort());
    const empty = await loadCrawlerReport(deps([]));
    assert.ok(empty.ok);
    assert.equal(empty.since, null);
    assert.deepEqual(empty.engines.map((e) => e.real), [0, 0, 0, 0]);
    assert.deepEqual(empty.byDay, []);
  });

  await atest("기록을 못 읽으면 오류를 그대로 알린다 (0건으로 보이지 않게), 실패는 캐시하지 않는다", async () => {
    let fail = true;
    let reads = 0;
    const d: CrawlerDeps = {
      ...deps(JOURNAL),
      readLines: async function* () {
        reads++;
        if (fail) throw new Error("journalctl 실행 실패: ENOENT");
        yield* JOURNAL;
      },
    };
    const get = createCrawlerReporter(d);
    const bad = await get();
    assert.deepEqual([bad.ok, !bad.ok && bad.error], [false, "journalctl 실행 실패: ENOENT"]);
    fail = false;
    assert.equal((await get()).ok, true);
    await get(); // 10분 안에는 다시 읽지 않는다
    assert.equal(reads, 2);
    await get({ fresh: true });
    assert.equal(reads, 3);
  });

  await atest("관리자 API: 관리자 토큰이 아니면 403, 기록을 읽지도 않는다", async () => {
    let asked = 0;
    const api = { isAdmin: async (t: string) => t === "admin", getReport: async () => (asked++, loadCrawlerReport(deps(JOURNAL))) };
    const call = (auth?: string) => handleCrawlerRequest(new Request("https://www.eloan.kr/api/admin/crawlers", { headers: auth ? { authorization: auth } : {} }), api);
    assert.equal((await call()).status, 403);
    assert.equal((await call("Bearer nope")).status, 403);
    assert.equal(asked, 0);
    const ok = await call("Bearer admin");
    assert.equal(ok.status, 200);
    assert.equal(((await ok.json()) as { ok: boolean }).ok, true);
  });

  test("화면 연결: 관리자 통계 화면에 카드가 있고, API 라우트는 node 런타임", () => {
    assert.match(readFileSync(join(ROOT, "src", "app", "admin", "page.tsx"), "utf8"), /<AdminCrawlerCard \/>/);
    assert.match(readFileSync(join(ROOT, "src", "app", "api", "admin", "crawlers", "route.ts"), "utf8"), /runtime = "nodejs"/);
  });

  console.log(`\ncrawler-visit: ${passed}개 통과`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
