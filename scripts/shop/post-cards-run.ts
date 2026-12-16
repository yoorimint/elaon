// 글 맞춤 상품 카드 고르기 1회 — 실행 방법 두 가지가 같이 쓴다.
//  1) 예약: 서버 crontab 15분마다 (scripts/server/post-cards-cron.sh → POST /api/shop/post-cards, 배포가 설치)
//     GitHub 예약 실행이 한 번도 돌지 않아(2026-12-15 확인) 노션 동기화처럼 서버 안으로 옮김
//  2) 점검·지정 검색어: GitHub Actions "shop post cards" (scripts/shop/post-cards.ts — 수동·작업 브랜치 push)
// 공개된 생활정보 글 중 아직 표(post_product_cards)에 줄이 없는 글을 최신 글부터 POST_CARDS_PER_RUN 편씩 본다.
// 글 하나 고르는 규칙은 post-cards-core.ts pickCardForPost (AI 검색어 → 쿠팡 검색 → AI 선택 → 딥링크 검사 → 사진).
//  - card: 표에 저장 + 그 글 화면 새로 만들기 → 첫 문단 아래 배너 자리가 카드로
//  - none: 표에 이유와 함께 저장 → 그 글은 다이나믹 배너 그대로 (noneDueForRetry 규칙으로 나중에 다시)
//  - 쿠팡 한도 초과면 이번 실행은 거기서 멈춤. 네트워크·AI·사진 실패는 저장하지 않고 다음 실행에 다시
//  - 링크 검사 실패(우리 추적 코드가 아님 등)는 저장하지 않고 실행을 실패로 표시
// 로그에는 키·토큰·글 본문·AI 설명을 찍지 않고 글 주소·결과·검색어·상품 번호·카드 이름만.

import type { SupabaseClient } from "@supabase/supabase-js";
import { showsContextCard } from "@/lib/ads-config";
import { createCoupangClient } from "@/lib/coupang-api";
import { fetchImageDefault } from "@/lib/notion-sync";
import { IMAGE_CACHE_SECONDS } from "@/lib/notion-sync-store";
import { POST_CARDS_TABLE } from "@/lib/post-cards";
import { sectionPostPath, whereSection, type TaggedSection } from "@/lib/post-section";
import { isManualContent } from "@/lib/shop-post-types";
import { generate, resetRunState } from "./providers/llm";
import type { Secrets } from "./providers/types";
import { resetUsage, usageLine } from "./usage";
import {
  CARD_AI_OPTIONS,
  CARD_IMAGE_BUCKET,
  CARD_SEARCH_LIMIT,
  POST_CARDS_PER_RUN,
  cardImagePath,
  forcedTodo,
  isMissingTableError,
  pickCardForPost,
  noneDueForRetry,
  parseForcedKeywords,
  pickTargets,
  toCardWebp,
  type PickDeps,
  type PickPost,
  type PostCardSave,
} from "./post-cards-core";

// 카드를 고르는 섹션 (생활정보만 — 화면 쪽 CONTEXT_CARD_SECTIONS 와 같아야 한다)
export const SECTION: TaggedSection = "info";
const PAGE = 1000;
const MAX_ROWS = 20_000; // 안전 상한

export type RunCount = { card: number; none: number; retry: number; error: number };
export type RunResult = { count: RunCount; failed: boolean; summary: string };
export type RunOptions = {
  sb: SupabaseClient;
  loadSecrets: () => Promise<Secrets>; // 쿠팡·AI 키 (관리자 화면에서 저장한 shop_secrets)
  revalidate: (slugs: string[]) => Promise<string>; // 카드가 생긴 글 화면 새로 만들기 → 로그 한 줄
  log: (line: string) => void;
  forcedText?: string | null; // 지정 검색어 요청 파일 내용 (GitHub 점검 실행만)
};

export const summaryLine = (c: RunCount) => `카드 ${c.card} · 카드 없음 ${c.none} · 다음에 다시 ${c.retry} · 오류 ${c.error}`;
const EMPTY_RESULT: RunResult = { count: { card: 0, none: 0, retry: 0, error: 0 }, failed: false, summary: summaryLine({ card: 0, none: 0, retry: 0, error: 0 }) };

// 서버 한 번 응답 줄 수 상한(1,000)이 있어 빈 응답까지 이어 받는다
async function allRows<T>(page: (from: number, to: number) => PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }>): Promise<{ rows: T[]; error: { code?: string; message: string } | null }> {
  const rows: T[] = [];
  for (let from = 0; from < MAX_ROWS; ) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) return { rows, error };
    const got = (data ?? []) as T[];
    if (!got.length) break;
    rows.push(...got);
    from += got.length;
  }
  return { rows, error: null };
}

export async function loadPost(sb: SupabaseClient, slug: string): Promise<PickPost | null> {
  const { data, error } = await sb.from("shop_posts").select("slug,title,content").eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) throw new Error(`글 읽기 실패: ${error.message}`);
  const p = data as { slug: string; title: string; content: unknown } | null;
  if (!p || !isManualContent(p.content)) return null;
  return { slug: p.slug, section: SECTION, title: p.title, blocks: p.content.blocks };
}

async function save(sb: SupabaseClient, row: PostCardSave): Promise<void> {
  const now = new Date().toISOString();
  const { error } = await sb.from(POST_CARDS_TABLE).upsert({ ...row, picked_at: now, updated_at: now }, { onConflict: "slug,section" });
  if (error) throw new Error(`카드 저장 실패: ${error.message}`);
}

export async function runPostCards(opts: RunOptions): Promise<RunResult> {
  const { sb, log } = opts;
  if (!showsContextCard(SECTION)) throw new Error(`화면 설정(CONTEXT_CARD_SECTIONS)에 ${SECTION} 이 없음`);
  resetRunState(); // 서버에서 15분마다 같은 프로세스로 돌므로 지난 실행의 "막힌 모델" 기억을 지운다
  resetUsage();

  // 표 확인 + 이미 본 글
  const done = await allRows<{ slug: string; status: string; picked_at: string; keyword: string | null }>((from, to) =>
    sb.from(POST_CARDS_TABLE).select("slug,status,picked_at,keyword").eq("section", SECTION).order("slug").range(from, to),
  );
  if (isMissingTableError(done.error)) {
    log("표 post_product_cards 가 없음 — supabase/post-product-cards.sql 을 먼저 실행해야 함 (Supabase SQL 편집기). 이번 실행은 아무것도 안 함");
    return { ...EMPTY_RESULT };
  }
  if (done.error) throw new Error(`카드 표 읽기 실패: ${done.error.message}`);

  // 공개된 생활정보 글 (최신순)
  const posts = await allRows<{ slug: string }>((from, to) =>
    whereSection(sb.from("shop_posts").select("slug,published_at").eq("status", "published"), SECTION)
      .order("published_at", { ascending: false })
      .order("slug")
      .range(from, to),
  );
  if (posts.error) throw new Error(`글 목록 읽기 실패: ${posts.error.message}`);
  // 지정 검색어 글 먼저 (표에 줄이 있어도 다시 — 같은 검색어로 이미 카드가 있으면 건너뜀), 남은 자리에 아직 안 본 글
  const forced = parseForcedKeywords(opts.forcedText);
  const published = new Set(posts.rows.map((r) => r.slug));
  const forcedTargets = forcedTodo(forced, published, done.rows).map((slug) => ({ slug }));
  // 이미 본 글은 건너뛰되, 카드 없음 줄 중 다시 볼 때가 된 것(noneDueForRetry)은 다시 고른다
  const retry = done.rows.filter((r) => noneDueForRetry(r));
  const skip = new Set([...done.rows.filter((r) => !noneDueForRetry(r)).map((r) => r.slug), ...forcedTargets.map((t) => t.slug)]);
  const targets = [...forcedTargets, ...pickTargets(posts.rows, skip, Math.max(0, POST_CARDS_PER_RUN - forcedTargets.length))];
  log(`공개 생활정보 글 ${posts.rows.length}편 · 표에 있는 글 ${done.rows.length}편 (카드 없음 재시도 대상 ${retry.length}편) · 이번에 볼 글 ${targets.length}편 (지정 ${forcedTargets.length}편, 한 번에 최대 ${POST_CARDS_PER_RUN}편)`);
  if (!targets.length) return { ...EMPTY_RESULT };

  const secrets = await opts.loadSecrets();
  if (!secrets.GEMINI_API_KEY && !secrets.ANTHROPIC_API_KEY) throw new Error("AI 키 미등록 (Gemini 또는 Claude) — 관리자 화면 ⚙️ 설정");
  const accessKey = (secrets.COUPANG_ACCESS_KEY ?? "").trim();
  const secretKey = (secrets.COUPANG_SECRET_KEY ?? "").trim();
  if (!accessKey || !secretKey) throw new Error("쿠팡 키 미등록 — 관리자 화면 ⚙️ 설정");

  const coupang = createCoupangClient({ loadKeys: async () => ({ accessKey, secretKey }) });
  const deps: PickDeps = {
    async ask(prompt, schema) {
      return (await generate(secrets, prompt, { ...CARD_AI_OPTIONS, jsonSchema: schema })).text;
    },
    async search(keyword) {
      return (await coupang.search(keyword, CARD_SEARCH_LIMIT)).products;
    },
    async deeplink(url) {
      return (await coupang.deeplink([url])).get(url);
    },
    // 쿠팡 사진 받기(리다이렉트 따라감) → 600×600 webp → 저장소 cards/<상품번호>.webp (캐시 1년)
    async storeImage(productId, imageUrl) {
      const got = await fetchImageDefault(imageUrl);
      if (!got.contentType.startsWith("image/")) throw new Error(`사진이 아님 (${got.contentType || "형식 모름"})`);
      const webp = await toCardWebp(got.bytes);
      const path = cardImagePath(productId);
      const up = await sb.storage.from(CARD_IMAGE_BUCKET).upload(path, webp, { contentType: "image/webp", upsert: true, cacheControl: IMAGE_CACHE_SECONDS });
      if (up.error) throw new Error(`사진 업로드 실패: ${up.error.message}`);
      return sb.storage.from(CARD_IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
    },
  };

  const cardSlugs: string[] = [];
  const count = { card: 0, none: 0, retry: 0, error: 0 };
  let failed = false;
  for (const t of targets) {
    const where = sectionPostPath(SECTION, t.slug);
    const post = await loadPost(sb, t.slug);
    if (!post) {
      log(`${where}: 건너뜀 — 노션 글 모양이 아님`);
      continue;
    }
    const out = await pickCardForPost(post, deps, forced.get(t.slug) ?? null);
    if (out.kind === "card" || out.kind === "none") {
      await save(sb, out.save);
      count[out.kind]++;
      if (out.kind === "card") cardSlugs.push(t.slug);
      log(`${where}: ${out.kind === "card" ? "카드" : "카드 없음 (배너 유지)"} — ${out.log}`);
      continue;
    }
    log(`${where}: ${out.kind === "error" ? "오류" : "보류"} — ${out.log}`);
    if (out.kind === "stop") break;
    count[out.kind]++;
    if (out.kind === "error") failed = true;
  }

  log(`결과: ${summaryLine(count)}`);
  log(`AI 사용: ${usageLine()}`);
  if (cardSlugs.length) log(await opts.revalidate(cardSlugs));
  return { count, failed, summary: summaryLine(count) };
}

