// 유행템 찾기 (scripts/ops/trend-check.ts) 의 커밋 메시지 해석 — 외부 호출 없는 순수 함수라 따로 둔다 (테스트용)

export const NEWS_QUERIES = ["품절 대란", "오픈런 인기", "품귀 현상", "요즘 유행 디저트", "완판 신상"];
const MAX_COMPARE = 13; // 기준 1 + 4개씩 3묶음
const MAX_NEWS_QUERIES = 10;

/** "키워드:a;b;c" → ["a","b","c"] (괄호·줄바꿈 앞까지, 중복 제거) */
function parseList(msg: string, key: string, max: number): string[] {
  const m = msg.match(new RegExp(`${key}:([^\\n)]+)`));
  if (!m) return [];
  return [...new Set(m[1].split(";").map((k) => k.trim()).filter(Boolean))].slice(0, max);
}

/** "유행비교:a;b;c" → ["a","b","c"] (최대 13개) */
export function parseTrendKeywords(msg: string): string[] {
  return parseList(msg, "유행비교", MAX_COMPARE);
}

/** "유행뉴스:a;b" → ["a","b"], 그냥 "유행뉴스" 면 기본 검색어 */
export function parseNewsQueries(msg: string): string[] {
  const custom = parseList(msg, "유행뉴스", MAX_NEWS_QUERIES);
  return custom.length ? custom : NEWS_QUERIES;
}

/** 첫 후보를 기준으로, 나머지를 4개씩 묶어 [기준, ...4개] 묶음들로 나눈다 */
export function trendBatches(keywords: string[]): string[][] {
  const [base, ...rest] = keywords;
  if (!base) return [];
  if (!rest.length) return [[base]];
  const out: string[][] = [];
  for (let i = 0; i < rest.length; i += 4) out.push([base, ...rest.slice(i, i + 4)]);
  return out;
}

