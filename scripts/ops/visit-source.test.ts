// 방문 기록 거르기·유입 구분 회귀 테스트 (2026-12-16 사장님 지시: "봇 빼고 직접 나눠서 기록해라")
//  - 주소모음 방문의 90%가 "직접 방문"이었다 — 배포·알림 날마다 튀고 모든 분류에 고르게 퍼진 모양이라 화면을 그려 읽는 로봇으로 봄
//  - 로봇은 기록하지 않고, 주소 없는 앱 유입(네이버앱·카톡 …)은 "app://이름" 으로 남겨 진짜 직접 방문과 나눈다
//  실행: npm run test:shop (이 파일만: npx tsx --tsconfig tsconfig.json scripts/ops/visit-source.test.ts)

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { shouldLogVisit, visitReferrer } from "../../src/lib/visit-source";

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

const IPHONE_SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const NAVER_APP = `${IPHONE_SAFARI.replace(" Safari/604.1", "")} NAVER(inapp; search; 2000; 12.10.3; 15PRO)`;
const KAKAO = "Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 KAKAOTALK/10.9.0 (INAPP)";

test("로봇·자동화 브라우저는 기록하지 않는다 (구글봇 렌더링·네이버 Yeti·Bing·헤드리스)", () => {
  for (const ua of [
    "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.204 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0 Safari/537.36",
    "",
  ]) assert.equal(shouldLogVisit(ua, false), false, ua);
  assert.equal(shouldLogVisit(IPHONE_SAFARI, true), false, "webdriver 켜진 자동화 브라우저");
});

test("사람 브라우저·앱은 기록한다", () => {
  for (const ua of [IPHONE_SAFARI, NAVER_APP, KAKAO]) assert.equal(shouldLogVisit(ua, false), true, ua);
});

test("이전 주소가 있으면 그대로, 없으면 앱 이름, 그것도 없으면 직접 방문(null)", () => {
  assert.equal(visitReferrer("https://m.search.naver.com/search.naver", NAVER_APP), "https://m.search.naver.com/search.naver");
  assert.equal(visitReferrer("", NAVER_APP), "app://naver");
  assert.equal(visitReferrer(null, KAKAO), "app://kakaotalk");
  assert.equal(visitReferrer("", IPHONE_SAFARI), null);
});

test("어드민 통계 SQL·주소모음통계가 app:// 를 앱 유입으로 보여 준다 (직접 방문에 섞지 않음)", () => {
  const sql = readFileSync("supabase/visit-source.sql", "utf8");
  assert.match(sql, /when p_referrer like 'app:\/\/%' then '\(앱\) '/);
  assert.match(sql, /public\.visit_source_label\(v\.referrer\) <> 'eloan\.kr'/); // 랜딩 TOP 에서 앱 유입이 빠지지 않게
  const py = readFileSync("scripts/ops/picks-visits.py", "utf8");
  assert.match(py, /url\.startswith\("app:\/\/"\)/);
});

console.log(`\n방문 기록 테스트 ${passed}개 통과`);
