// shop_posts 공개 조회 중 서버·브라우저 양쪽에서 쓰는 것 (anon 키로 되는 조회만 — Supabase 클라이언트를 받아서 쓴다).
// 서버: src/lib/shop-posts-server.ts, 브라우저: 초안 미리보기(src/app/shop/[slug]/ShopDraftPreview.tsx)
// 테이블 하나를 쇼핑·생활정보·블로그가 같이 쓰므로 목록 조회에는 언제나 섹션 조건(whereSection — src/lib/post-section.ts)을 건다.

import type { SupabaseClient } from "@supabase/supabase-js";
import { whereSection, type PostSection } from "./post-section";
import type { RelatedPost, ShopPost } from "./shop-post-types";
import { pageRange } from "./pagination";

export type ShopPostListItem = Pick<ShopPost, "slug" | "title" | "description" | "published_at" | "products">;

// 공개 글 목록 (최신순, 그 섹션만)
export async function fetchPublishedPosts(sb: SupabaseClient, section: PostSection, limit = 100): Promise<ShopPostListItem[]> {
  const { data } = await whereSection(sb.from("shop_posts").select("slug,title,description,published_at,products").eq("status", "published"), section)
    .order("published_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as ShopPostListItem[];
}

// 목록 한 페이지 + 전체 공개 글 수 (페이지 나누기 — src/lib/pagination.ts). 오류는 던진다 (빈 목록을 1시간 캐시하지 않게)
export async function fetchPublishedPage(
  sb: SupabaseClient,
  section: PostSection,
  page: number,
): Promise<{ posts: ShopPostListItem[]; total: number }> {
  const { from, to } = pageRange(page);
  const { data, count, error } = await whereSection(
    sb.from("shop_posts").select("slug,title,description,published_at,products", { count: "exact" }).eq("status", "published"),
    section,
  )
    .order("published_at", { ascending: false })
    .range(from, to);
  // PGRST103 = 마지막 페이지보다 뒤 (없는 페이지 → 화면이 404)
  if (error?.code === "PGRST103") return { posts: [], total: 0 };
  if (error) throw new Error(`글 목록 조회 실패: ${error.message}`);
  return { posts: (data ?? []) as ShopPostListItem[], total: count ?? 0 };
}

// 사이트맵용 (주소·실제 수정 시각만)
export async function fetchPublishedSlugs(sb: SupabaseClient, section: PostSection, limit = 1000): Promise<{ slug: string; updated_at: string }[]> {
  const { data, error } = await whereSection(sb.from("shop_posts").select("slug,updated_at").eq("status", "published"), section)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`글 목록 조회 실패: ${error.message}`);
  return (data ?? []) as { slug: string; updated_at: string }[];
}

// 공개 글 한 건 (섹션 상관없이 — 화면이 inSection 으로 자기 섹션인지 확인한다: 다른 섹션 글이면 404)
export async function fetchPublishedBySlug(sb: SupabaseClient, slug: string): Promise<ShopPost | null> {
  const { data, error } = await sb.from("shop_posts").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
  // 글 화면은 하루 캐시라, DB 일시 오류를 "공개 글 없음(초안 화면)"으로 캐시하지 않게 오류로 던진다
  if (error) throw new Error(`글 조회 실패: ${error.message}`);
  return (data as ShopPost | null) ?? null;
}

// 초안 포함 한 건 (주소를 아는 경우). RPC 가 없으면(SQL 미실행) null. 섹션은 부르는 쪽이 확인
export async function fetchPostBySlugAnyStatus(sb: SupabaseClient, slug: string): Promise<ShopPost | null> {
  const { data, error } = await sb.rpc("get_shop_post_by_slug", { p_slug: slug });
  if (error) return null;
  const rows = (data ?? []) as ShopPost[];
  return rows[0] ?? null;
}

// 섹션의 공개 글 (최신순, excludeSlug 는 뺌) — 관련 글 조회의 뼈대
function relatedQuery(sb: SupabaseClient, section: PostSection, excludeSlug: string, limit: number) {
  return whereSection(sb.from("shop_posts").select("slug,title,products").eq("status", "published").neq("slug", excludeSlug), section)
    .order("published_at", { ascending: false })
    .limit(limit);
}

// 같은 카테고리(노션 "카테고리" = content.category)의 공개 글만 (최신순). 카테고리가 없으면 빈 목록 — 다른 글로 채우지 않는다
export async function fetchSameCategoryPosts(
  sb: SupabaseClient,
  category: string | undefined,
  excludeSlug: string,
  limit: number,
  section: PostSection,
): Promise<RelatedPost[]> {
  if (!category) return [];
  return ((await relatedQuery(sb, section, excludeSlug, limit).eq("content->>category", category)).data ?? []) as RelatedPost[];
}

// ---------- "함께 보면 좋은 글" ----------
// 섹션마다 고르는 법 (글 화면·초안 미리보기가 모두 fetchRelatedPosts 하나로 받는다):
//  - latest: 같은 카테고리 최신 글, 모자라면 섹션 최신 글 (쇼핑)
//  - neighbors: 발행 순서로 가까운 글 (생활정보, 2026-12-18~). 최신 글만 고르면 오래된 글로 가는 링크가 없어져
//    검색 로봇이 목록 3~4쪽까지 넘겨야 닿는다 — 가까운 글끼리 이으면 모든 글이 다른 글 몇 편에서 링크를 받는다
//  - none: 표시 안 함 (블로그)
const RELATED_MODE: Record<PostSection, "latest" | "neighbors" | "none"> = { shop: "latest", info: "neighbors", blog: "none" };
const NEIGHBOR_POOL = 500; // 이웃을 고를 때 읽는 공개 글 수 (제목·주소만이라 가볍다)

export const showsRelatedPosts = (section: PostSection): boolean => RELATED_MODE[section] !== "none";

export type NeighborRow = RelatedPost & { category: string | null };

/**
 * 발행 순서로 가까운 글 고르기 (순수 함수). all = 그 섹션 공개 글 최신순.
 * 같은 카테고리 글 먼저, 그 안에서 발행 순서가 가까운 순. 모자라면 다른 카테고리의 가까운 글로 채운다.
 * slug 가 목록에 없으면(초안 미리보기) 맨 앞(최신) 자리로 본다.
 */
export function pickNeighborPosts(all: readonly NeighborRow[], slug: string, category: string | undefined, limit: number): RelatedPost[] {
  const at = Math.max(0, all.findIndex((p) => p.slug === slug));
  return all
    .map((p, i) => ({ p, far: Math.abs(i - at), other: category && p.category === category ? 0 : 1 }))
    .filter((x) => x.p.slug !== slug)
    .sort((a, b) => a.other - b.other || a.far - b.far)
    .slice(0, limit)
    .map(({ p }) => ({ slug: p.slug, title: p.title, products: p.products }));
}

async function fetchNeighborPosts(sb: SupabaseClient, section: PostSection, slug: string, category: string | undefined, limit: number): Promise<RelatedPost[]> {
  const { data } = await whereSection(sb.from("shop_posts").select("slug,title,products,category:content->>category").eq("status", "published"), section)
    .order("published_at", { ascending: false })
    .limit(NEIGHBOR_POOL);
  return pickNeighborPosts((data ?? []) as NeighborRow[], slug, category, limit);
}

// 우리가 이미 공개한 같은 섹션 글만. 고르는 법은 위 RELATED_MODE
export async function fetchRelatedPosts(
  sb: SupabaseClient,
  category: string | undefined,
  excludeSlug: string,
  limit = 4,
  section: PostSection = "shop",
): Promise<RelatedPost[]> {
  const mode = RELATED_MODE[section];
  if (mode === "none") return [];
  if (mode === "neighbors") return fetchNeighborPosts(sb, section, excludeSlug, category, limit);
  const out = await fetchSameCategoryPosts(sb, category, excludeSlug, limit, section);
  if (out.length < limit) {
    const recent = ((await relatedQuery(sb, section, excludeSlug, limit)).data ?? []) as RelatedPost[];
    for (const p of recent) {
      if (out.length >= limit) break;
      if (!out.some((x) => x.slug === p.slug)) out.push(p);
    }
  }
  return out;
}

// 생활정보 글 하단 "관련 구매 가이드" 바 (src/components/InfoShopGuideBar.tsx): 같은 카테고리의 공개 쇼핑 글 중 최신 1편.
// 같은 카테고리 쇼핑 글이 없거나 카테고리가 비어 있으면 null (바 없음 — 아무 쇼핑 글로 대신하지 않는다)
export async function fetchShopGuideForInfo(sb: SupabaseClient, category: string | undefined, infoSlug: string): Promise<RelatedPost | null> {
  const [guide] = await fetchSameCategoryPosts(sb, category?.trim() ? category : undefined, infoSlug, 1, "shop");
  return guide ?? null;
}

// 관리자 섹션 글 목록(조회수 표시용): 그 섹션의 공개 글만 (최신순). 공개 글이라 anon 키로도 읽힌다.
// 지금은 관리자 "📰 생활정보 글"·"✍️ 블로그 글" 탭이 쓴다 (src/components/SectionAdminPosts.tsx). 쇼핑 글 관리 목록(초안 포함·편집용)은 따로 — src/lib/shop-posts.ts listAllPosts
export type SectionAdminRow = Pick<ShopPost, "id" | "slug" | "title" | "created_at" | "published_at"> & {
  notion_url: string | null; // 노션에서 온 글이면 노션 페이지 주소 (content.notion.url)
};

export async function fetchPublishedForAdmin(sb: SupabaseClient, section: PostSection, limit = 200): Promise<SectionAdminRow[]> {
  const { data, error } = await whereSection(
    sb.from("shop_posts").select("id,slug,title,created_at,published_at,notion_url:content->notion->>url").eq("status", "published"),
    section,
  )
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as SectionAdminRow[];
}

// 주소모음 페이지 아래 글 링크의 재료: 그 섹션 공개 글 전부(제목·주소만), 발행 순서 — 오래된 글 먼저 (src/lib/post-links.ts)
// 오류는 던진다 (빈 목록을 캐시하지 않게 — 부르는 쪽이 그 묶음만 숨긴다)
export const POST_LINK_POOL_MAX = 1000;
export async function fetchPostLinkPool(sb: SupabaseClient, section: PostSection): Promise<{ slug: string; title: string }[]> {
  const { data, error } = await whereSection(sb.from("shop_posts").select("slug,title").eq("status", "published"), section)
    .order("published_at", { ascending: true })
    .order("slug", { ascending: true })
    .limit(POST_LINK_POOL_MAX);
  if (error) throw new Error(`글 링크 목록 조회 실패: ${error.message}`);
  return (data ?? []) as { slug: string; title: string }[];
}
