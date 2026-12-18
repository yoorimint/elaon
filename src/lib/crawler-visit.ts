// 검색 로봇 방문 기록 (순수 함수 — 미들웨어·테스트에서 씀, 외부 호출 없음)
//
// 왜: 12/18 네이버가 쇼핑·생활글을 한 편도 색인하지 않았는데(0/101), 로봇이 "안 오는지"와 "와서 보고도 안 넣는지"를
//     구분할 기록이 없었다. nginx 접속 기록은 배포 계정이 읽을 수 없다(root·adm 전용).
// 어떻게: 미들웨어(src/middleware.ts)가 검색 로봇 요청마다 아래 한 줄을 서비스 출력에 남긴다 → 서버 journal 에 쌓이고,
//     관리자 통계 화면 "검색 로봇 방문" 카드(src/lib/crawler-report.ts)가 읽어 검색엔진·구역·날짜별로 센다.
//     DB 는 쓰지 않는다. 일반 방문자는 남기지 않는다.
// IP: 로봇 이름을 사칭한 요청을 가려내려고(진짜 네이버 로봇은 IP 역방향 이름이 naver.com) 서버 기록에만 남긴다.
//     관리자 화면에는 IP 를 내보내지 않는다.

/** 기록 줄의 표시. 집계(crawler-report.ts)가 이 낱말로 줄을 찾는다 */
export const CRAWLER_LOG_MARK = "crawler-visit";

/**
 * 줄 끝에 붙는 표시: 페이지를 읽은 것이 아니라, 읽은 페이지 안의 링크(상단 메뉴 등)를 화면이 미리 받아 두는 요청.
 * 왜: 자바스크립트를 실행하는 로봇이 주소모음 한 쪽을 읽으면 메뉴 주소(/, /shop, /info, /blog, /login …)가 같은 분에
 *     묶음으로 따라 찍혀서 "목록까지는 온다"로 잘못 읽혔다(2026-12-18). 집계는 이 표시가 있는 줄을 방문 수에서 뺀다.
 */
export const CRAWLER_PREFETCH_MARK = "prefetch";

/**
 * 화면이 링크를 미리 받는 요청인지.
 * Next 는 미리받기 표시(rsc 머리말·_rsc 주소)를 미들웨어에 넘기기 전에 지운다(직접 확인 — 표시가 안 붙었다).
 * 그래서 브라우저가 스스로 붙이는 sec-fetch-dest 로 가른다: 주소를 직접 여는 요청은 "document",
 * 화면 안 스크립트가 받아 가는 요청은 "empty". 브라우저가 아닌 수집기는 이 머리말을 안 보낸다 → 방문으로 센다.
 * rsc·_rsc 도 같이 본다 (Next 가 나중에 지우지 않게 바뀌어도 맞게).
 */
export function isPrefetchRequest(headers: { get(name: string): string | null }, searchParams: { has(name: string): boolean }): boolean {
  return headers.get("sec-fetch-dest") === "empty" || headers.get("rsc") !== null || headers.get("next-router-prefetch") !== null || searchParams.has("_rsc");
}

// user-agent 표시 → 검색엔진 이름. 위에서부터 먼저 맞는 것 하나만 쓴다.
// 앱 안 브라우저(NAVER(inapp, DaumApps)는 사람이라 맞지 않게 적는다.
const CRAWLERS: readonly (readonly [RegExp, string])[] = [
  [/Yeti\/|NaverBot/i, "naver"],
  [/Googlebot|Google-InspectionTool|GoogleOther/i, "google"],
  [/bingbot/i, "bing"],
  [/Daumoa|Daum\//i, "daum"],
];

const MAX_PATH = 200;

/** 검색 로봇이면 검색엔진 이름(naver·google·bing·daum), 아니면 null */
export function crawlerName(userAgent: string | null | undefined): string | null {
  const ua = userAgent ?? "";
  return CRAWLERS.find(([re]) => re.test(ua))?.[1] ?? null;
}

const isLoopback = (ip: string) => ip.startsWith("127.") || ip === "::1";

/**
 * 프록시(nginx)가 넘긴 머리말에서 방문자 IP. 없거나 IP 모양이 아니면 "-". 기록 줄이 깨지지 않게 IP 글자만 받는다.
 * nginx 가 x-forwarded-for 를 안 넘기면 Next 가 그 칸을 nginx 주소(127.0.0.1)로 채우므로, 그때는 x-real-ip 를 쓴다.
 */
export function clientIp(forwardedFor: string | null | undefined, realIp: string | null | undefined): string {
  const candidates = [(forwardedFor ?? "").split(",")[0].trim(), (realIp ?? "").trim()];
  return candidates.find((ip) => /^[0-9a-fA-F.:]{3,45}$/.test(ip) && !isLoopback(ip)) ?? "-";
}

/**
 * 남길 한 줄: "crawler-visit <검색엔진> <경로> <IP>" (미리받기 요청이면 끝에 " prefetch"). 검색 로봇이 아니면 null.
 * 경로는 빈칸 없는 한 낱말이 되게 한다 (점검 스크립트가 빈칸으로 나눠 읽는다).
 */
export function crawlerVisitLine(input: {
  userAgent: string | null | undefined;
  pathname: string;
  forwardedFor?: string | null;
  realIp?: string | null;
  prefetch?: boolean;
}): string | null {
  const bot = crawlerName(input.userAgent);
  if (!bot) return null;
  const path = (input.pathname || "/").replace(/\s+/g, "%20").slice(0, MAX_PATH);
  const line = `${CRAWLER_LOG_MARK} ${bot} ${path} ${clientIp(input.forwardedFor, input.realIp)}`;
  return input.prefetch ? `${line} ${CRAWLER_PREFETCH_MARK}` : line;
}
