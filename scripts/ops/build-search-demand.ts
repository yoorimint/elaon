// 네이버 검색량 원자료(scripts/ops/data/keyword-volume-*.json) → 제목 틀이 쓰는 작은 표(src/lib/picks-search-demand.ts)
//
// 실행: npx tsx scripts/ops/build-search-demand.ts scripts/ops/data/keyword-volume-2026-12-16.json
// 원자료 받는 법: first-lab 의 일회성 조회(elaon-keyword-volume 브랜치) 또는 운영 점검 '검색량' 단계.
// 표에는 "서비스 이름 + 검색 의도"(예: 클로드 + 요금제) 조합 중 월 MIN_VOLUME 이상만 남긴다.
import { readFileSync, writeFileSync } from "node:fs";

const MIN_VOLUME = 100;
const OUT = "src/lib/picks-search-demand.ts";

type Raw = {
  checked: string;
  pages: Record<string, { base: string; combos: Record<string, number>; related: [string, number][] }>;
};

const norm = (s: string) => s.replace(/\s/g, "").toLowerCase();

export function demandOf(page: Raw["pages"][string]): Record<string, number> {
  const base = norm(page.base);
  const out: Record<string, number> = {};
  const add = (keyword: string, total: number) => {
    const k = norm(keyword);
    if (!k.startsWith(base) || k === base) return; // 이름 + 의도 조합만 (영어 이름 조합·다른 말은 뺌)
    const suffix = k.slice(base.length);
    if (total >= MIN_VOLUME) out[suffix] = Math.max(out[suffix] ?? 0, total);
  };
  for (const [q, t] of Object.entries(page.combos)) add(q, t);
  for (const [q, t] of page.related) add(q, t); // 1차 연관 검색어 (예: 트립닷컴 고객센터)
  return out;
}

function main() {
  const file = process.argv[2];
  if (!file) throw new Error("원자료 JSON 경로를 주세요");
  const raw = JSON.parse(readFileSync(file, "utf8")) as Raw;
  const pages: Record<string, Record<string, number>> = {};
  for (const [key, page] of Object.entries(raw.pages)) {
    const d = demandOf(page);
    if (Object.keys(d).length) pages[key] = Object.fromEntries(Object.entries(d).sort((a, b) => b[1] - a[1]));
  }
  const body = [
    "// 자동 생성 파일 — 직접 고치지 말고 scripts/ops/build-search-demand.ts 로 다시 만든다.",
    `// 네이버 월간 검색수(PC+모바일), "서비스 이름 + 검색 의도" 조합 중 월 ${MIN_VOLUME}회 이상. 확인일 ${raw.checked}.`,
    "// 키: \"{분류}/{hubSlug}\", 값: { 의도: 월 검색수 } (예: \"ai/claude\": { 요금제: 70500 })",
    `export const SEARCH_DEMAND_CHECKED = ${JSON.stringify(raw.checked)};`,
    "",
    `export const SEARCH_DEMAND: Record<string, Record<string, number>> = ${JSON.stringify(pages, null, 2)};`,
    "",
  ].join("\n");
  writeFileSync(OUT, body);
  console.log(`${OUT}: 페이지 ${Object.keys(pages).length}개`);
}

if (process.argv[1]?.endsWith("build-search-demand.ts")) main();
