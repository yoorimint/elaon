"use client";

// 글 주소(/shop/<slug> · /info/<slug> · /blog/<slug>)의 404 화면.
// 공개 글이 아니면 서버는 404 로 답하고(검색엔진에는 없는 페이지), 이 화면이 브라우저에서 초안 미리보기를 불러온다.
// 초안도 없으면 "글을 찾을 수 없습니다" (ShopDraftPreview).
// not-found.tsx 는 주소 값을 받지 못해서 slug 는 지금 주소의 마지막 마디에서 읽는다.

import { usePathname } from "next/navigation";
import { ShopDraftPreview } from "@/app/shop/[slug]/ShopDraftPreview";
import type { PostSection } from "@/lib/post-section";

export function PostNotFound({ section }: { section: PostSection }) {
  const slug = decodeURIComponent((usePathname() ?? "").split("/").filter(Boolean).pop() ?? "");
  return <ShopDraftPreview slug={slug} section={section} />;
}
