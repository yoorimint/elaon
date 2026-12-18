// 노션에서 쓴 글 섹션(생활정보 /info/<slug> · 블로그 /blog/<slug>)의 글 화면 공용 (서버 컴포넌트).
// 쇼핑 글 화면(/shop/[slug])은 AI 글·상품 바가 있어 따로다 (src/app/shop/[slug]/page.tsx).
// 라우트 파일(src/app/<섹션>/[slug]/page.tsx)은 캐시 설정(revalidate·generateStaticParams)과 섹션 이름만 정하고 여기를 부른다.
//  - 본문: 쇼핑 노션 글과 같은 ShopManualArticle (머리 경로·고지 문구 규칙은 섹션마다 — 그 파일 LOOK)
//  - 다른 섹션 글의 slug 로 열면 404 (테이블을 같이 써서 slug 가 같은 공간 — src/lib/post-section.ts)
//  - 초안·없는 글: 쇼핑 글과 같은 방식 — 응답은 404 이고(검색엔진에는 없는 페이지), 화면은 그 404 화면(PostNotFound)이
//    브라우저에서 초안을 불러와 보여 준다. 없으면 "찾을 수 없음"
//  - 함께 보면 좋은 글: 섹션별 규칙(src/lib/shop-posts-public.ts RELATED_MODE) — 생활정보는 발행 순서로 가까운 글
//  - 글 안 쿠팡 배너(첫 문단 아래·중간·끝): showsInlineBanners(섹션) — 생활정보·블로그 전부 (src/lib/ads-config.ts)
//    생활정보 글(showsContextCard)은 표 post_product_cards 에 카드가 있으면 첫 문단 아래 자리가 그 카드 (src/lib/post-cards-server.ts).
//    카드가 없거나 표 읽기가 안 되면 그 자리는 다이나믹 배너 그대로. 가운데·끝은 언제나 배너
//  - 하단 바: 사이트 공용 순환 바(SiteBottomBar — layout.tsx, 2026-12-15부터 꺼 둠 SITE_BOTTOM_BAR_ENABLED). 글 화면은 따로 띄우지 않는다.
//    생활정보 글만 같은 카테고리 쇼핑 글 1편으로 가는 바(InfoShopGuideBar)를 쓸 수 있다 — 지금은 꺼 둠(INFO_GUIDE_BAR_ENABLED, 켜면 순환 바 대신).
//    쇼핑 글이 바뀌면 revalidateSection("shop") 이 생활정보 글 화면도 새로 만들어 바를 다시 고른다.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd, articleLd, breadcrumbLd } from "@/components/JsonLd";
import { InfoShopGuideBar } from "@/components/InfoShopGuideBar";
import { ShopManualArticle } from "@/components/ShopManualArticle";
import { ShopViewTracker } from "@/components/ShopViewTracker";
import { INFO_GUIDE_BAR_ENABLED, showsContextCard, showsInlineBanners } from "@/lib/ads-config";
import { loadPostCard } from "@/lib/post-cards-server";
import { SECTION_META, sectionPostPath, type TaggedSection } from "@/lib/post-section";
import { findShopGuideForInfo, listRelatedPosts, lookupPublishedPost } from "@/lib/shop-posts-server";
import { postCategory, postDescription, postImages } from "@/lib/shop-manual";
import { isManualPost } from "@/lib/shop-post-types";

const SITE = "https://www.eloan.kr";

// shopGuide = 같은 카테고리 쇼핑 글 바를 고를지 (켜면 그 섹션 글은 순환 바 대신 — hidesSiteBottomBar)
const POST_PAGE: Record<TaggedSection, { shopGuide: boolean }> = {
  info: { shopGuide: INFO_GUIDE_BAR_ENABLED },
  blog: { shopGuide: false },
};

// 이 섹션의 공개 글 (없으면 null = 초안 미리보기). 다른 섹션 글이거나 직접 쓴 글(노션) 모양이 아니면 404
export async function loadSectionPost(slug: string, section: TaggedSection) {
  const found = await lookupPublishedPost(slug, section);
  if (found.otherSection || (found.post && !isManualPost(found.post))) notFound();
  return found.post && isManualPost(found.post) ? found.post : null;
}

export async function sectionPostMetadata(slug: string, section: TaggedSection): Promise<Metadata> {
  const post = await loadSectionPost(slug, section);
  // 공개 글이 아니면(초안·없는 글) 검색엔진에 노출하지 않음
  if (!post) return { title: SECTION_META[section].name, robots: { index: false, follow: false } };
  const description = postDescription(post);
  const image = postImages(post)[0];
  const url = sectionPostPath(section, post.slug);
  return {
    title: { absolute: post.title },
    description,
    alternates: { canonical: url, types: { "application/rss+xml": "/rss.xml" } },
    openGraph: {
      title: post.title,
      description,
      type: "article",
      url,
      siteName: "eloan",
      locale: "ko_KR",
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      ...(image ? { images: [image] } : {}),
    },
    twitter: { card: "summary", title: post.title, description },
  };
}

export default async function SectionPostPage({ slug, section }: { slug: string; section: TaggedSection }) {
  const post = await loadSectionPost(slug, section);
  // 공개 글이 아니면 404 — 화면은 src/app/<섹션>/[slug]/not-found.tsx (초안 미리보기)
  if (!post) notFound();

  const url = `${SITE}${sectionPostPath(section, post.slug)}`;
  const look = POST_PAGE[section];
  // 관련 쇼핑 글 바를 끈 동안은 조회도 하지 않는다
  const guide = look.shopGuide ? await findShopGuideForInfo(postCategory(post), post.slug) : null;
  // 글 맞춤 상품 카드는 카드를 넣는 섹션(생활정보)만 읽는다
  const topCard = showsContextCard(section) ? await loadPostCard(post.slug, section) : null;
  const related = await listRelatedPosts(postCategory(post), post.slug, 4, section);
  return (
    <main>
      <JsonLd
        data={breadcrumbLd([
          { name: "홈", url: `${SITE}/` },
          { name: SECTION_META[section].name, url: `${SITE}${SECTION_META[section].path}` },
          { name: post.title, url },
        ])}
      />
      <JsonLd
        data={articleLd({
          url,
          headline: post.title,
          description: postDescription(post),
          datePublished: post.published_at ?? post.created_at,
          dateModified: post.updated_at ?? post.published_at ?? post.created_at,
          images: postImages(post),
          ...(post.content.category ? { keywords: [post.content.category] } : {}),
        })}
      />
      <ShopManualArticle post={post} inlineBanners={showsInlineBanners(section)} topCard={topCard} related={related} />
      {/* 조회수: 공개 글에서만 (초안 미리보기는 안 셈) — 쇼핑 글과 같은 기록기·같은 RPC (slug 로 셈, src/lib/shop-views.ts) */}
      <ShopViewTracker slug={post.slug} />
      <InfoShopGuideBar guide={guide} />
    </main>
  );
}
