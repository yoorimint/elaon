// 글이 바뀐 뒤 화면을 바로 새로 만든다 (서버 라우트 전용 — next/cache).
//  - 쇼핑: 홈(최신 쇼핑 글)·/shop·글 화면·RSS·사이트맵 + 생활정보 글 화면 전부(하단 "관련 구매 가이드" 바가 쇼핑 글을 고름)
//  - 생활정보: /info·글 화면 전부(함께 보면 좋은 글이 서로를 고름)·사이트 전체 RSS·사이트맵
//  - 블로그: /blog·글 화면·사이트 전체 RSS·사이트맵 (하단 바가 쇼핑 글을 고르지 않아 쇼핑 글이 바뀌어도 상관없음)
// 관리자 버튼(/api/shop/revalidate)·노션 동기화(/api/shop/notion-sync)가 같이 쓴다.

import { revalidatePath } from "next/cache";
import { SECTION_META, sectionPostPath, type PostSection } from "./post-section";

export const isSlug = (s: unknown): s is string => typeof s === "string" && /^[\w-]{1,80}$/.test(s);

// 섹션마다 slug 와 상관없이 새로 만들 화면
//  - 홈(/)에는 최신 쇼핑 글·생활글이 같이 있다 (src/app/page.tsx HOME_LATEST)
const SECTION_PAGES: Record<PostSection, string[]> = {
  shop: ["/", SECTION_META.shop.path, "/shop/rss.xml"],
  info: ["/", SECTION_META.info.path],
  blog: [SECTION_META.blog.path],
};

// 다른 섹션 글 화면 중 이 섹션 글이 바뀌면 같이 새로 만들 것 (동적 주소 전체 — revalidatePath(경로 틀, "page"))
//  - 생활정보 글 하단 바(InfoShopGuideBar)가 같은 카테고리 최신 쇼핑 글을 고르므로, 쇼핑 글 발행·내림·삭제 때 다시 고르게
//    (안 그러면 하루 캐시 동안 내린 쇼핑 글로 가는 바가 남는다). 다음 방문 때 새로 만들어진다
//  - 생활정보 글의 "함께 보면 좋은 글"은 발행 순서로 가까운 생활글이라(shop-posts-public.ts), 생활글이 발행·내림되면 이웃 글 화면도 다시 고르게
//  - 목록 2페이지부터(/<섹션>/page/N): 새 글 하나에 모든 페이지 글이 한 칸씩 밀리므로 페이지 전체를 다시 만든다
const DEPENDENT_POST_ROUTES: Record<PostSection, string[]> = {
  shop: ["/info/[slug]", "/shop/page/[n]"],
  info: ["/info/[slug]", "/info/page/[n]"],
  blog: ["/blog/page/[n]"],
};

// 새로 만들 것 목록 (순수 함수 — 테스트가 섹션마다 확인). paths = 주소 하나씩, routes = 동적 주소 틀 전체 (revalidatePath(틀, "page"))
export function revalidateTargets(section: PostSection, slugs: string[]): { paths: string[]; routes: string[] } {
  return {
    paths: [...SECTION_PAGES[section], ...slugs.filter(isSlug).map((slug) => sectionPostPath(section, slug)), "/rss.xml", "/sitemap.xml"],
    routes: [...DEPENDENT_POST_ROUTES[section]],
  };
}

export function revalidateSection(section: PostSection, slugs: string[]): void {
  const { paths, routes } = revalidateTargets(section, slugs);
  for (const route of routes) revalidatePath(route, "page");
  for (const p of paths) revalidatePath(p);
}
