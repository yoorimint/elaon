// 상품 카드 모델 비교 시험 (저장 없음) — 운영 점검 커밋 메시지에 '카드비교'.
// 이미 카드가 붙은 최근 생활정보 글 COMPARE_POSTS 편을 flash-lite 만으로 다시 골라 보고,
// 지금 붙어 있는 카드(그때 flash·Claude 가 고른 것)와 나란히 찍는다.
// 12/16: lite 가 실제로 무엇을 고르는지 보려고 추가 (결과를 보고 카드는 flash 만 쓰기로 함 — CARD_AI_OPTIONS).
// - 검색어·상품 고르기(chooseProductForPost)까지만 한다. 딥링크·사진·표 저장·화면 갱신은 하지 않는다.
// - 쿠팡 검색은 글마다 1번 (시간당 10회 한도 안에서 — src/lib/coupang-limits.ts).
// - 공개 로그라 글 제목·검색어·상품 번호·상품 이름만 찍는다 (본문·AI 설명 안 찍음).
import { createClient } from "@supabase/supabase-js";
import { createCoupangClient } from "@/lib/coupang-api";
import { POST_CARDS_TABLE } from "@/lib/post-cards";
import { loadSecrets } from "../shop/db";
import { CARD_AI_OPTIONS, CARD_SEARCH_LIMIT, chooseProductForPost } from "../shop/post-cards-core";
import { SECTION, loadPost } from "../shop/post-cards-run";
import { geminiGenerate, resolveGeminiModels } from "../shop/providers/gemini";

const COMPARE_POSTS = 5;

type CardRow = { slug: string; keyword: string | null; product_id: number | null; name: string | null };

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 필요");
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const secrets = await loadSecrets();
  if (!secrets.GEMINI_API_KEY && process.env.GEMINI_API_KEY) secrets.GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  // 가장 최신 lite 하나로 고정 (geminiGenerate 는 GEMINI_MODEL 이 있으면 그 모델만 쓴다 — Claude·flash 로 넘어가지 않게)
  const lite = (await resolveGeminiModels(secrets)).find((m) => m.endsWith("-lite"));
  if (!lite) throw new Error("쓸 수 있는 flash-lite 모델이 목록에 없음");
  process.env.GEMINI_MODEL = lite;

  const { data, error } = await sb
    .from(POST_CARDS_TABLE)
    .select("slug,keyword,product_id,name")
    .eq("section", SECTION)
    .eq("status", "card")
    .order("picked_at", { ascending: false })
    .limit(COMPARE_POSTS);
  if (error) throw new Error(`카드 표 읽기 실패: ${error.message}`);
  const rows = (data ?? []) as CardRow[];
  console.log(`비교 모델: ${lite} · 대상: 카드가 붙은 최근 생활정보 글 ${rows.length}편 (저장 안 함)\n`);

  const accessKey = (secrets.COUPANG_ACCESS_KEY ?? "").trim();
  const secretKey = (secrets.COUPANG_SECRET_KEY ?? "").trim();
  if (!accessKey || !secretKey) throw new Error("쿠팡 키 미등록");
  const coupang = createCoupangClient({ loadKeys: async () => ({ accessKey, secretKey }) });
  const deps = {
    ask: async (prompt: string, schema: Record<string, unknown>) =>
      (await geminiGenerate(secrets, prompt, { ...CARD_AI_OPTIONS, strongOnly: false, jsonSchema: schema })).text,
    search: async (keyword: string) => (await coupang.search(keyword, CARD_SEARCH_LIMIT)).products,
  };

  for (const [i, row] of rows.entries()) {
    const post = await loadPost(sb, row.slug);
    console.log(`${i + 1}. ${post?.title ?? row.slug}`);
    console.log(`   지금 카드: 검색어 "${row.keyword ?? "-"}" → ${row.product_id ?? "-"} "${row.name ?? "-"}"`);
    if (!post) {
      console.log("   lite: 글을 못 읽음 (노션 글 모양이 아님)\n");
      continue;
    }
    const t0 = Date.now();
    const out = await chooseProductForPost(post, deps);
    const secs = Math.round((Date.now() - t0) / 1000);
    if (out.kind === "chosen") {
      const same = String(out.product.productId) === String(row.product_id) ? " (같은 상품)" : "";
      console.log(`   lite   : 검색어 "${out.keyword}" → ${out.product.productId} "${out.product.name}"${same} · ${secs}초\n`);
    } else {
      console.log(`   lite   : ${out.kind} — ${out.log} · ${secs}초\n`);
    }
  }
}

main().catch((e) => console.log(`비교 시험 실패: ${e instanceof Error ? e.message : String(e)}`));
