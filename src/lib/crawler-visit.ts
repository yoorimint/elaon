// 검색 로봇 방문 기록 (순수 함수 — 미들웨어·테스트에서 씀, 외부 호출 없음)
//
// 왜: 12/18 네이버가 쇼핑·생활글을 한 편도 색인하지 않았는데(0/101), 로봇이 "안 오는지"와 "와서 보고도 안 넣는지"를
//     구분할 기록이 없었다. nginx 접속 기록은 배포 계정이 읽을 수 없다(root·adm 전용).
// 어떻게: 미들웨어(src/middleware.ts)가 검색 로봇 요청마다 아래 한 줄을 서비스 출력에 남긴다 → 서버 journal 에 쌓이고
//     (배포 계정이 읽을 수 있음), 운영 점검 '로봇접속'(scripts/server/crawler-access-check.sh)이 로봇·날짜·구역별로 센다.
//     DB 는 쓰지 않는다. 일반 방문자는 남기지 않는다.
// IP: 로봇 이름을 사칭한 요청을 가려내려고(진짜 네이버 로봇은 IP 역방향 이름이 naver.com) 서버 기록에만 남긴다.
//     점검 결과(공개 로그)에는 IP 를 찍지 않고 개수만 찍는다.

/** 기록 줄의 표시. 점검 스크립트가 이 낱말로 줄을 찾는다 (scripts/server/crawler-access-check.sh 의 MARK 와 같아야 함) */
export const CRAWLER_LOG_MARK = "crawler-visit";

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
 * 남길 한 줄: "crawler-visit <검색엔진> <경로> <IP>". 검색 로봇이 아니면 null.
 * 경로는 빈칸 없는 한 낱말이 되게 한다 (점검 스크립트가 빈칸으로 나눠 읽는다).
 */
export function crawlerVisitLine(input: {
  userAgent: string | null | undefined;
  pathname: string;
  forwardedFor?: string | null;
  realIp?: string | null;
}): string | null {
  const bot = crawlerName(input.userAgent);
  if (!bot) return null;
  const path = (input.pathname || "/").replace(/\s+/g, "%20").slice(0, MAX_PATH);
  return `${CRAWLER_LOG_MARK} ${bot} ${path} ${clientIp(input.forwardedFor, input.realIp)}`;
}
