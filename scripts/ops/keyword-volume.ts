// 주소모음 상세 페이지별 네이버 연관 검색어·월간 검색수 (네이버 검색광고 API 키워드 도구)
// 운영 점검 '검색량' 단계에서 실행: npx tsx --tsconfig tsconfig.json scripts/ops/keyword-volume.ts
// 목적: 검색 제목을 추측이 아니라 실제로 많이 검색하는 말로 조합하려고 (사장님 지시 2026-12-16)
// 서명 방식은 first-lab 저장소 bot/naver_ads.py 와 같다. 문서: https://naver.github.io/searchad-apidoc/
// 저장소·로그가 공개라 키는 절대 찍지 않는다. 네이버 오류 문구에는 보낸 키가 그대로 들어 있어 긴 영숫자는 가린다.
import { createHmac } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { listHubs } from "@/lib/picks";

const BASE = "https://api.searchad.naver.com";
const URI = "/keywordstool";
const TOP_PER_PAGE = 15; // 페이지마다 남길 연관 검색어 수
const DELAY_MS = 350; // 호출 간격 (API 초당 호출 제한 대비)

export type KeywordStat = { keyword: string; pc: number; mobile: number; total: number };

// HMAC-SHA256("{timestamp}.{method}.{uri}") → base64
export function sign(secret: string, timestamp: string, method: string, uri: string): string {
  return createHmac("sha256", secret).update(`${timestamp}.${method}.${uri}`).digest("base64");
}

// 검색수가 적으면 API 가 "< 10" 문자열을 준다 → 5로 본다
export function parseCount(v: unknown): number {
  if (typeof v === "number") return v;
  const t = String(v ?? "").trim();
  if (t.startsWith("<")) return 5;
  const n = Number(t);
  return Number.isFinite(n) ? n : 0;
}

// 힌트(서비스 이름)가 들어간 연관 검색어만, 검색수 많은 순으로
export function pickRelated(list: { relKeyword: string; monthlyPcQcCnt: unknown; monthlyMobileQcCnt: unknown }[], hint: string, top = TOP_PER_PAGE): KeywordStat[] {
  const h = hint.replace(/\s/g, "").toLowerCase();
  return list
    .filter((k) => k.relKeyword.replace(/\s/g, "").toLowerCase().includes(h))
    .map((k) => {
      const pc = parseCount(k.monthlyPcQcCnt);
      const mobile = parseCount(k.monthlyMobileQcCnt);
      return { keyword: k.relKeyword, pc, mobile, total: pc + mobile };
    })
    .sort((a, b) => b.total - a.total)
    .slice(0, top);
}

// 검색 힌트 = 한국 사람이 부르는 이름: 한글 이름 → 없으면 이름에서 괄호 부분을 뺀 것 (API 는 힌트에 공백 불가)
export function hintFor(item: { name: string; koName?: string }): string {
  return (item.koName ?? item.name.replace(/\s*\(.*?\)\s*/g, "")).replace(/\s/g, "");
}

export const redact = (text: string) => text.replace(/[0-9A-Za-z+/=_-]{24,}/g, "(가림)");

async function keywordStats(hint: string, env: { customer: string; license: string; secret: string }) {
  const ts = String(Date.now());
  const url = `${BASE}${URI}?${new URLSearchParams({ hintKeywords: hint, showDetail: "1" })}`;
  const res = await fetch(url, {
    headers: { "X-Timestamp": ts, "X-API-KEY": env.license, "X-Customer": env.customer, "X-Signature": sign(env.secret, ts, "GET", URI) },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${redact(await res.text()).slice(0, 200)}`);
  return ((await res.json()).keywordList ?? []) as Parameters<typeof pickRelated>[0];
}

async function main() {
  const env = {
    customer: process.env.NAVER_AD_CUSTOMER_ID ?? "",
    license: process.env.NAVER_AD_ACCESS_LICENSE ?? "",
    secret: process.env.NAVER_AD_SECRET_KEY ?? "",
  };
  if (!env.customer || !env.license || !env.secret) {
    console.log("검색광고 키 없음 — GitHub Secrets 에 NAVER_AD_CUSTOMER_ID·NAVER_AD_ACCESS_LICENSE·NAVER_AD_SECRET_KEY 를 넣어 주세요");
    return;
  }
  const out: Record<string, { hint: string; keywords: KeywordStat[] }> = {};
  let fail = 0;
  for (const e of listHubs()) {
    const hint = hintFor(e.item);
    try {
      const keywords = pickRelated(await keywordStats(hint, env), hint);
      out[`${e.categorySlug}/${e.hubSlug}`] = { hint, keywords };
      console.log(`${e.categorySlug}/${e.hubSlug} [${hint}] ` + keywords.slice(0, 6).map((k) => `${k.keyword} ${k.total}`).join(" · "));
    } catch (err) {
      fail++;
      console.log(`${e.categorySlug}/${e.hubSlug} [${hint}] 실패: ${redact(String(err))}`);
      if (fail >= 5 && Object.keys(out).length === 0) break; // 키 문제면 계속 불러도 소용없다
    }
    await new Promise((r) => setTimeout(r, DELAY_MS));
  }
  mkdirSync("ops-out", { recursive: true });
  writeFileSync("ops-out/keyword-volume.json", JSON.stringify(out, null, 1));
  console.log(`완료: ${Object.keys(out).length}쪽, 실패 ${fail}`);
}

if (process.argv[1]?.endsWith("keyword-volume.ts")) main();
