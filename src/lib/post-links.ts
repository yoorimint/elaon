// 주소모음 페이지 아래 "글 링크" 나누기 (순수 함수 — 외부 호출 없음. 화면: src/components/PicksPostLinks.tsx)
//
// 왜: 2026-12-18 서버 기록에서 네이버 로봇은 주소모음만 돌고 쇼핑·생활글은 한 편도 읽지 않았다. 주소모음에서 글로 가는
//     링크가 쇼핑 분류 한 곳(최신 쇼핑 글 5편)뿐이었고 생활글로 가는 링크는 어디에도 없었다.
// 어떻게: 주소모음 모든 페이지에 섹션마다 글 몇 편을 건다. 최신 글만 걸면 오래된 글은 링크가 없으므로,
//     페이지 순번 × 편수 자리부터 차례로 잘라 준다 → (페이지 수 × 편수 ≥ 글 수)이면 모든 글이 어딘가에서 링크를 받는다.
//     글은 발행 순서(오래된 글 먼저)로 세워서, 새 글이 늘어도 앞쪽 페이지의 링크는 그대로다.

import { CHECKLISTS } from "./checklists";
import { COMPARISONS } from "./comparisons";
import { PICK_CATEGORIES, listHubs } from "./picks";
import type { PostSection } from "./post-section";

export type PostLink = { slug: string; title: string };

/** 주소모음 페이지에 거는 글 묶음: 섹션·제목·한 페이지에 거는 편수 (순서대로 보인다) */
export const PICKS_POST_LINK_GROUPS: readonly { section: PostSection; heading: string; count: number }[] = [
  { section: "shop", heading: "🛒 후기로 비교한 인기 제품", count: 3 },
  { section: "info", heading: "📌 알아 두면 좋은 생활정보", count: 3 },
];

/** 글 링크를 거는 주소모음 페이지 전부 (순번이 곧 글을 자르는 자리 — 새 페이지는 종류별 끝에 붙는다) */
export function picksPagePaths(): string[] {
  return [
    "/picks",
    ...PICK_CATEGORIES.map((c) => `/picks/${c.slug}`),
    ...listHubs().map((e) => `/picks/${e.categorySlug}/${e.hubSlug}`),
    "/picks/vs",
    ...COMPARISONS.map((c) => `/picks/vs/${c.slug}`),
    "/picks/checklist",
    ...CHECKLISTS.map((c) => `/picks/checklist/${c.slug}`),
  ];
}

let pageIndexes: Map<string, number> | null = null;

/** 주소모음 페이지의 순번. 목록에 없는 주소면 0 (링크가 안 보이는 것보다 첫 묶음이라도 보이게) */
export function picksPageIndex(path: string): number {
  pageIndexes ??= new Map(picksPagePaths().map((p, i) => [p, i]));
  return pageIndexes.get(path) ?? 0;
}

/**
 * 이 페이지에 걸 글 count 편. posts 는 발행 순서(오래된 글 먼저).
 * 순번 × count 자리부터 차례로, 끝을 넘으면 처음으로 돌아간다. 글이 count 편 이하면 전부.
 */
export function pickPostLinks<T>(posts: readonly T[], pageIndex: number, count: number): T[] {
  if (posts.length <= count) return [...posts];
  const start = (Math.max(0, pageIndex) * count) % posts.length;
  return Array.from({ length: count }, (_, k) => posts[(start + k) % posts.length]);
}
