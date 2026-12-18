// 네이버 웹문서 색인 확인 (읽기 전용) — 운영 점검 커밋 메시지에 '네이버색인'.
// 공개된 생활정보 글마다 "제목 그대로" 네이버 검색 API(웹문서 webkr)에 물어, 결과 100개 안에 우리 주소가 있는지 본다.
// 12/18: 사장님이 글 제목으로 네이버 검색했는데 안 나온다고 해서 추가. 공식 API 만 쓴다 (화면 긁기 없음).
// 공개 로그라 글 제목·주소·날짜만 찍는다.
import { createClient } from "@supabase/supabase-js";
import { whereSection } from "@/lib/post-section";
import { loadSecrets } from "../shop/db";
import { naverSearch } from "../shop/providers/naver";

const SITE_HOST = "eloan.kr";
const RESULTS = 100; // webkr 한 번에 받을 수 있는 최대
const PAUSE_MS = 300; // API 초당 호출 제한을 넘지 않게

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 필요");
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const secrets = await loadSecrets();

  const { data, error } = await whereSection(sb.from("shop_posts").select("slug,title,published_at").eq("status", "published"), "info")
    .order("published_at", { ascending: true })
    .limit(500);
  if (error) throw new Error(`글 목록 읽기 실패: ${error.message}`);
  const posts = (data ?? []) as { slug: string; title: string; published_at: string }[];

  let found = 0;
  const lines: string[] = [];
  for (const p of posts) {
    const items = await naverSearch(secrets, "webkr", p.title, RESULTS);
    const rank = items.findIndex((i) => i.link.includes(SITE_HOST));
    if (rank >= 0) found++;
    lines.push(`${rank >= 0 ? `✅ ${rank + 1}위` : "❌ 없음"} | ${p.published_at.slice(0, 10)} | /info/${p.slug} | ${p.title}`);
    await new Promise((r) => setTimeout(r, PAUSE_MS));
  }
  console.log(`네이버 웹문서에서 제목 그대로 검색 → 결과 ${RESULTS}개 안에 우리 글: ${found}/${posts.length}편\n`);
  console.log(lines.join("\n"));

  // 사이트 전체가 웹문서에 얼마나 잡히는지 (주소로 검색)
  const any = await naverSearch(secrets, "webkr", SITE_HOST, RESULTS);
  const ours = any.filter((i) => i.link.includes(SITE_HOST));
  console.log(`\n"${SITE_HOST}" 검색 → 결과 ${any.length}개 중 우리 주소 ${ours.length}개`);
  ours.slice(0, 15).forEach((i) => console.log(`  ${i.link}`));
}

main().catch((e) => console.log(`네이버 색인 확인 실패: ${e instanceof Error ? e.message : String(e)}`));
