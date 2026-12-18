// 네이버 웹문서 색인 확인 (읽기 전용) — 운영 점검 커밋 메시지에 '네이버색인'.
// 12/18: 사장님이 생활정보 글 제목으로 네이버 검색했는데 안 나온다고 해서 추가. 공식 검색 API 만 쓴다 (화면 긁기 없음).
//  1) 섹션별(생활정보·쇼핑·블로그): 글 "제목 그대로" 웹문서(webkr) 검색 → 결과 100개 안에 우리 주소가 있는 글 수
//  2) "eloan.kr" 검색에 잡힌 우리 주소를 경로별로 셈 (네이버가 우리 사이트의 어떤 페이지를 갖고 있나)
//  3) 중복 확인: 생활정보 글 몇 편의 본문 첫 문장을 웹문서·블로그·카페에서 그대로 검색 → 같은 문장이 다른 곳에 있나
// 공개 로그라 글 제목·주소·공개된 본문 첫 문장·검색 결과 주소만 찍는다.
import { createClient } from "@supabase/supabase-js";
import { whereSection, type PostSection } from "@/lib/post-section";
import { flattenBlocks, isManualContent } from "@/lib/shop-post-types";
import { loadSecrets } from "../shop/db";
import { naverSearch, type NaverSearchType } from "../shop/providers/naver";
import type { Secrets } from "../shop/providers/types";

const SITE_HOST = "eloan.kr";
const RESULTS = 100; // webkr 한 번에 받을 수 있는 최대
const PAUSE_MS = 300; // API 초당 호출 제한을 넘지 않게
const SECTIONS: PostSection[] = ["info", "shop", "blog"];
const SENTENCE_POSTS = 3; // 중복 확인할 생활정보 글 수
const pause = () => new Promise((r) => setTimeout(r, PAUSE_MS));

type Post = { slug: string; title: string; published_at: string; content: unknown };

async function search(secrets: Secrets, type: NaverSearchType, query: string, n = RESULTS) {
  const items = await naverSearch(secrets, type, query, n);
  await pause();
  return items;
}

// 본문 첫 문단의 첫 문장 (30자 이상) — 다른 곳에 같은 글이 있는지 찾는 지문
function firstSentence(content: unknown): string | null {
  if (!isManualContent(content)) return null;
  for (const b of flattenBlocks(content.blocks)) {
    if (b.type !== "paragraph") continue;
    const s = b.text.split(/(?<=[.?!요다])\s/)[0]?.trim();
    if (s && s.length >= 30) return s.slice(0, 80);
  }
  return null;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 필요");
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const secrets = await loadSecrets();

  // 1) 섹션별 제목 검색
  const infoPosts: Post[] = [];
  for (const section of SECTIONS) {
    const { data, error } = await whereSection(sb.from("shop_posts").select("slug,title,published_at,content").eq("status", "published"), section)
      .order("published_at", { ascending: true })
      .limit(500);
    if (error) throw new Error(`${section} 글 목록 읽기 실패: ${error.message}`);
    const posts = (data ?? []) as Post[];
    if (section === "info") infoPosts.push(...posts);
    const hits: string[] = [];
    for (const p of posts) {
      const items = await search(secrets, "webkr", p.title);
      const rank = items.findIndex((i) => i.link.includes(SITE_HOST));
      if (rank >= 0) hits.push(`   ✅ ${rank + 1}위 | ${p.published_at.slice(0, 10)} | ${p.title}`);
    }
    console.log(`[${section}] 제목 그대로 웹문서 검색 → 우리 글이 나온 글 ${hits.length}/${posts.length}편`);
    hits.slice(0, 10).forEach((h) => console.log(h));
  }

  // 2) 네이버가 가진 우리 페이지 (경로별)
  const any = await search(secrets, "webkr", SITE_HOST);
  const ours = any.filter((i) => i.link.includes(SITE_HOST)).map((i) => new URL(i.link).pathname);
  const byPath = new Map<string, number>();
  for (const p of ours) {
    const top = "/" + (p.split("/")[1] ?? "");
    byPath.set(top, (byPath.get(top) ?? 0) + 1);
  }
  console.log(`\n"${SITE_HOST}" 웹문서 검색 → 우리 주소 ${ours.length}개: ${[...byPath].map(([k, v]) => `${k} ${v}개`).join(", ")}`);
  ours.filter((p) => !p.startsWith("/picks")).forEach((p) => console.log(`   ${p}`));

  // 3) 본문 첫 문장이 다른 곳에 있나 (최근 글부터)
  console.log(`\n본문 첫 문장 그대로 검색 (다른 곳에 같은 글이 있으면 네이버가 중복으로 뺄 수 있음):`);
  for (const p of infoPosts.slice(-SENTENCE_POSTS).reverse()) {
    const s = firstSentence(p.content);
    console.log(`- ${p.title}\n  문장: "${s ?? "(첫 문장 못 찾음)"}"`);
    if (!s) continue;
    for (const type of ["webkr", "blog", "cafearticle"] as const) {
      const items = await search(secrets, type, `"${s}"`, 5);
      console.log(`  ${type}: ${items.length ? items.map((i) => i.link).join(" , ") : "결과 없음"}`);
    }
  }
}

main().catch((e) => console.log(`네이버 색인 확인 실패: ${e instanceof Error ? e.message : String(e)}`));
