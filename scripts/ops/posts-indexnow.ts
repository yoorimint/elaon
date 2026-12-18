// 공개된 글 전부(쇼핑·생활정보·블로그)를 IndexNow 로 한 번 알린다 — 운영 점검 커밋 메시지에 '글알림'.
// 평소에는 노션 동기화가 새 글·고친 글을 알린다(src/app/api/shop/notion-sync/route.ts). 이건 그 전에 빠졌던 글을 몰아서 다시 알리는 용도.
// 12/18: 네이버 웹문서에 글 페이지가 한 편도 없어서(0/101, scripts/ops/naver-index-check.ts) 추가.
// 같은 주소를 너무 자주 보내면 스팸으로 볼 수 있으니 필요할 때만 돌린다.
import { createClient } from "@supabase/supabase-js";
import { indexNowLine, pingIndexNow } from "@/lib/indexnow";
import { POST_SECTIONS, SECTION_META, sectionPostPath, whereSection } from "@/lib/post-section";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 필요");
  const sb = createClient(url, key, { auth: { persistSession: false } });

  const paths: string[] = [];
  for (const section of POST_SECTIONS) {
    const { data, error } = await whereSection(sb.from("shop_posts").select("slug").eq("status", "published"), section).limit(5000);
    if (error) throw new Error(`${section} 글 목록 읽기 실패: ${error.message}`);
    const slugs = ((data ?? []) as { slug: string }[]).map((r) => r.slug);
    console.log(`${section}: ${slugs.length}편`);
    paths.push(...slugs.map((s) => sectionPostPath(section, s)), SECTION_META[section].path);
  }
  // IndexNow 한 번에 10,000개까지
  console.log(`알림 ${paths.length}개 → ${indexNowLine(await pingIndexNow(paths))} (200·202 = 접수)`);
}

main().catch((e) => {
  console.log(`글 알림 실패: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
