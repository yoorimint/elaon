// 유행템 찾기 메시지 해석 회귀 테스트 — 외부 호출 없음. 실행: npm run test:shop
import assert from "node:assert/strict";
import { NEWS_QUERIES, parseNewsQueries, parseTrendKeywords, trendBatches } from "./trend-parse";

// 유행비교: 괄호 앞까지, 공백·중복 정리, 최대 13개
assert.deepEqual(parseTrendKeywords("운영 점검 (유행비교: 머랭롤 ;칸쵸;머랭롤;;버터떡) (쿠팡검색:x)"), ["머랭롤", "칸쵸", "버터떡"]);
assert.equal(parseTrendKeywords("유행비교:" + Array.from({ length: 20 }, (_, i) => `k${i}`).join(";")).length, 13);
assert.deepEqual(parseTrendKeywords("유행뉴스만"), []);

// 유행뉴스: 그냥 쓰면 기본 검색어, '유행뉴스:a;b' 면 그 검색어 (최대 10개)
assert.deepEqual(parseNewsQueries("운영 점검: 유행뉴스 유행비교:a;b"), NEWS_QUERIES);
assert.deepEqual(parseNewsQueries("(유행뉴스:연말 선물 품절;다이소 대란) (유행비교:a)"), ["연말 선물 품절", "다이소 대란"]);
assert.equal(parseNewsQueries("유행뉴스:" + Array.from({ length: 15 }, (_, i) => `q${i}`).join(";")).length, 10);

// 묶음: 네이버는 한 번에 5개까지 → 기준(첫 후보) + 4개씩, 기준은 매 묶음 맨 앞
assert.deepEqual(trendBatches([]), []);
assert.deepEqual(trendBatches(["a"]), [["a"]]);
assert.deepEqual(trendBatches(["a", "b", "c", "d", "e"]), [["a", "b", "c", "d", "e"]]);
const nine = trendBatches(["base", "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
assert.deepEqual(nine, [["base", "1", "2", "3", "4"], ["base", "5", "6", "7", "8"], ["base", "9"]]);
for (const b of nine) assert.ok(b.length <= 5 && b[0] === "base");

console.log("유행템 찾기 해석 테스트 통과");
