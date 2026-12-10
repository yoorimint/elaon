// 운영 점검: 유행템 찾기 (하단 배너 상품 고르기용) — .github/workflows/ops-check.yml '유행뉴스' / '유행비교:a;b;c'
//  - 유행뉴스: 네이버 뉴스에서 최근 "품절 대란·오픈런·품귀" 기사 제목을 모은다 (후보 상품 이름 찾기)
//  - 유행비교: 후보(최대 5개)의 네이버 검색어 트렌드를 최근 8주 일별로 비교 (요청 안 최댓값 = 100)
// 로그가 공개라 비밀값은 찍지 않는다. 뉴스 제목·검색 지수만 출력.
// 실행: MSG="유행뉴스 유행비교:머랭롤;어그" npx tsx --tsconfig tsconfig.json scripts/ops/trend-check.ts

import { loadSecrets } from "../shop/db";
import { cleanNaverText, naverSearch, searchTrend } from "../shop/providers/naver";

const NEWS_QUERIES = ["품절 대란", "오픈런 인기", "품귀 현상", "요즘 유행 디저트", "완판 신상"];
const DAY_MS = 86_400_000;
const ymd = (d: Date) => d.toISOString().slice(0, 10);

/** "유행비교:a;b;c" → ["a","b","c"] (최대 5개, 괄호·줄바꿈 앞까지) */
export function parseTrendKeywords(msg: string): string[] {
  const m = msg.match(/유행비교:([^\n)]+)/);
  return m ? m[1].split(";").map((k) => k.trim()).filter(Boolean).slice(0, 5) : [];
}

async function news(secrets: Awaited<ReturnType<typeof loadSecrets>>) {
  const seen = new Set<string>();
  for (const q of NEWS_QUERIES) {
    const items = await naverSearch(secrets, "news", q, 20, "date").catch((e) => {
      console.log(`[${q}] 실패: ${e instanceof Error ? e.message : e}`);
      return [];
    });
    console.log(`\n[뉴스: ${q}] 최신 ${items.length}건`);
    for (const it of items) {
      const title = cleanNaverText(it.title);
      if (seen.has(title)) continue;
      seen.add(title);
      const day = it.pubDate ? ymd(new Date(it.pubDate)) : "";
      console.log(`  ${day} ${title}`);
    }
  }
}

async function compare(secrets: Awaited<ReturnType<typeof loadSecrets>>, keywords: string[]) {
  const end = new Date(Date.now() - DAY_MS);
  const start = new Date(end.getTime() - 56 * DAY_MS);
  const results = await searchTrend(secrets, keywords.map((k) => ({ groupName: k, keywords: [k] })), ymd(start), ymd(end), "date");
  console.log(`\n[검색어 트렌드] ${ymd(start)} ~ ${ymd(end)} (네이버, 요청 안 최댓값 = 100)`);
  for (const r of results) {
    const v = r.data.map((d) => d.ratio);
    const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
    const recent = avg(v.slice(-14));
    const prev = avg(v.slice(-28, -14));
    const peak = r.data.reduce((a, b) => (b.ratio > a.ratio ? b : a), { period: "-", ratio: 0 });
    const growth = prev > 0 ? `${((recent / prev - 1) * 100).toFixed(0)}%` : "이전 0";
    // 주별 평균 (8칸) — 흐름 보기
    const weeks: string[] = [];
    for (let i = 0; i < v.length; i += 7) weeks.push(avg(v.slice(i, i + 7)).toFixed(1));
    console.log(`  ${r.title}: 최근 2주 평균 ${recent.toFixed(1)} · 그 전 2주 ${prev.toFixed(1)} (${growth}) · 최고 ${peak.ratio.toFixed(0)} (${peak.period})`);
    console.log(`    주별: ${weeks.join(" → ")}`);
  }
}

async function main() {
  const msg = process.env.MSG ?? "";
  const secrets = await loadSecrets();
  if (!secrets.NAVER_CLIENT_ID || !secrets.NAVER_CLIENT_SECRET) throw new Error("네이버 키 없음 (관리자 화면 → 키 설정)");
  if (msg.includes("유행뉴스")) await news(secrets);
  const kws = parseTrendKeywords(msg);
  if (kws.length) await compare(secrets, kws);
}

main().catch((e) => {
  console.error("유행 찾기 실패:", e instanceof Error ? e.message : e);
  process.exit(1);
});
