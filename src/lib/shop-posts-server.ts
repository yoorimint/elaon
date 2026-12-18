// 서버 컴포넌트용 공개 글 조회 (anon 키 → RLS 상 공개 글만 보임). 본문은 src/lib/shop-posts-public.ts (클라이언트를 받는 함수)
// 섹션(쇼핑 /shop · 생활정보 /info · 블로그 /blog)은 src/lib/post-section.ts — 섹션을 안 주면 쇼핑 (예전 호출 그대로)

import { unstable_cache } from "next/cache";
import { createServerClient } from "./supabase-server";
import { inSection, type PostSection } from "./post-section";
import type { RelatedPost, ShopPost } from "./shop-post-types";
import { fetchPostLinkPool, fetchPublishedBySlug, fetchPublishedPage, fetchPublishedPosts, fetchRelatedPosts, fetchShopGuideForInfo, type ShopPostListItem } from "./shop-posts-public";

export type { ShopPostListItem };

export type PublishedLookup =
  | { post: ShopPost; otherSection?: undefined }
  | { post: null; otherSection: boolean }; // otherSection = 공개 글이지만 다른 섹션 글 (그 주소로는 404)

// 이 섹션의 공개 글 한 건. 같은 slug 가 다른 섹션 글이면 otherSection (화면은 notFound — /shop/<생활정보 글> 은 열리지 않게)
export async function lookupPublishedPost(slug: string, section: PostSection): Promise<PublishedLookup> {
  const post = await fetchPublishedBySlug(createServerClient(), slug);
  if (!post) return { post: null, otherSection: false };
  return inSection(post.content, section) ? { post } : { post: null, otherSection: true };
}

export async function getPublishedPost(slug: string, section: PostSection = "shop"): Promise<ShopPost | null> {
  return (await lookupPublishedPost(slug, section)).post;
}

export async function listPublishedPosts(limit = 100, section: PostSection = "shop"): Promise<ShopPostListItem[]> {
  return fetchPublishedPosts(createServerClient(), section, limit);
}

// 주소모음 페이지 아래 글 링크의 재료 (src/components/PicksPostLinks.tsx). 주소모음 페이지 수백 개가 같은 목록을 쓰므로
// 섹션마다 1시간에 한 번만 DB 를 읽는다 (빌드 때도 페이지마다 조회하지 않게). 오류는 캐시하지 않는다.
// 이 1시간이 주소모음 페이지의 하루 캐시보다 짧아서, 주소모음 페이지도 실제로는 1시간마다 새로 만들어진다 (내린 글 링크가 1시간 안에 빠진다)
const POST_LINK_POOL_CACHE_SECONDS = 3600;
export const listPostLinkPool = unstable_cache(
  (section: PostSection) => fetchPostLinkPool(createServerClient(), section),
  ["post-link-pool"],
  { revalidate: POST_LINK_POOL_CACHE_SECONDS },
);

// 목록 화면 한 페이지 (/shop · /info · /blog 와 /page/N — src/components/SectionListPage.tsx)
export async function listPublishedPage(section: PostSection, page: number) {
  return fetchPublishedPage(createServerClient(), section, page);
}

// "함께 보면 좋은 글" — 본문은 src/lib/shop-posts-public.ts (초안 미리보기 화면도 같은 함수를 브라우저에서 씀)
export async function listRelatedPosts(
  category: string | undefined,
  excludeSlug: string,
  limit = 4,
  section: PostSection = "shop",
): Promise<RelatedPost[]> {
  return fetchRelatedPosts(createServerClient(), category, excludeSlug, limit, section);
}

// 생활정보 글 하단 "관련 구매 가이드" 바 — 고르는 규칙은 fetchShopGuideForInfo (src/lib/shop-posts-public.ts)
export async function findShopGuideForInfo(category: string | undefined, infoSlug: string): Promise<RelatedPost | null> {
  return fetchShopGuideForInfo(createServerClient(), category, infoSlug);
}
