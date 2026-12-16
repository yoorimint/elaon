// 사이트 방문 기록(log_visit)의 거르기·유입 구분 규칙 (순수 함수 — 브라우저·테스트에서 씀, 외부 호출 없음)
//
//  - 로봇은 기록하지 않는다: 글 조회수·배너 집계와 같은 판별(isBotUserAgent) + 자동화 브라우저(navigator.webdriver).
//    구글봇처럼 화면을 그려 읽는 로봇이 매번 새 방문자·"직접 방문"으로 잡혀 통계의 90%를 차지했다 (12/16).
//  - 이전 주소(referrer)가 비었을 때 앱 안 브라우저면 "app://이름" 으로 남긴다 (DB 열을 늘리지 않으려고 referrer 칸에 표시).
//    네이버앱·카톡처럼 주소를 안 넘기는 앱 유입을 진짜 "직접 방문"과 나누기 위해서. user-agent 자체는 저장하지 않는다.
import { isBotUserAgent } from "./shop-views";

export const APP_REFERRER_PREFIX = "app://";

// 앱 안 브라우저 표시 → 이름. 위에서부터 먼저 맞는 것 하나만 쓴다.
const IN_APP_BROWSERS: readonly (readonly [RegExp, string])[] = [
  [/NAVER\(inapp/i, "naver"],
  [/KAKAOTALK/i, "kakaotalk"],
  [/DaumApps/i, "daum"],
  [/Instagram/i, "instagram"],
  [/FBAN|FBAV/i, "facebook"],
  [/\bBAND\//, "band"],
  [/\bLine\//, "line"],
];

/** 방문을 기록할지: 로봇·자동화 브라우저면 false */
export function shouldLogVisit(userAgent: string | null | undefined, webdriver: boolean | undefined): boolean {
  return !webdriver && !isBotUserAgent(userAgent);
}

/** 기록할 유입 값: 이전 주소가 있으면 그대로, 없으면 앱 이름(app://naver 등), 그것도 아니면 null(직접 방문) */
export function visitReferrer(referrer: string | null | undefined, userAgent: string | null | undefined): string | null {
  if (referrer) return referrer;
  const ua = userAgent ?? "";
  const app = IN_APP_BROWSERS.find(([re]) => re.test(ua));
  return app ? APP_REFERRER_PREFIX + app[1] : null;
}
