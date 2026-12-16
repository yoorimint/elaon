// 검색량 조회(scripts/ops/keyword-volume.ts) 회귀 테스트 — 네트워크 없이 순수 함수만
import assert from "node:assert/strict";
import { hintFor, parseCount, pickRelated, redact, sign } from "./keyword-volume";

let n = 0;
function test(name: string, fn: () => void) {
  fn();
  n++;
  console.log(`  ✓ ${name}`);
}

console.log("검색량 조회");

test("서명은 first-lab 과 같은 HMAC-SHA256(timestamp.method.uri) base64", () => {
  // python: base64.b64encode(hmac.new(b"secret", b"1700000000000.GET./keywordstool", hashlib.sha256).digest())
  assert.equal(sign("secret", "1700000000000", "GET", "/keywordstool"), "A6Gzu+sW9C2ovLsH+T+rFrie81KwHy1xrodUFQERKf4=");
});

test("검색수 '< 10' 은 5, 숫자 문자열은 숫자", () => {
  assert.equal(parseCount("< 10"), 5);
  assert.equal(parseCount(1200), 1200);
  assert.equal(parseCount("340"), 340);
  assert.equal(parseCount(undefined), 0);
});

test("연관 검색어는 서비스 이름이 들어간 것만, 검색수 많은 순", () => {
  const list = [
    { relKeyword: "클로드 사용법", monthlyPcQcCnt: 100, monthlyMobileQcCnt: 300 },
    { relKeyword: "챗GPT", monthlyPcQcCnt: 9000, monthlyMobileQcCnt: 9000 },
    { relKeyword: "클로드요금제", monthlyPcQcCnt: 200, monthlyMobileQcCnt: 500 },
  ];
  const r = pickRelated(list, "클로드");
  assert.deepEqual(r.map((k) => k.keyword), ["클로드요금제", "클로드 사용법"]);
  assert.equal(r[0].total, 700);
});

test("힌트는 한글 이름 우선, 없으면 괄호를 뺀 이름, 공백 없이", () => {
  assert.equal(hintFor({ name: "Claude", koName: "클로드" }), "클로드");
  assert.equal(hintFor({ name: "Notion AI", koName: "노션 AI" }), "노션AI");
  assert.equal(hintFor({ name: "디지털엑스 (구 코빗)" }), "디지털엑스");
});

test("오류 문구 속 긴 영숫자(키)는 가린다", () => {
  assert.equal(redact("invalid license 0100000000a1b2c3d4e5f6a7b8c9d0e1f2 x"), "invalid license (가림) x");
});

console.log(`\n검색량 조회 테스트 ${n}개 통과`);
