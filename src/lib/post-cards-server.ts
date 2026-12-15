// 글 맞춤 상품 카드 읽기 (서버 컴포넌트 전용 — 글 조회 src/lib/shop-posts-server.ts 와 같은 anon 클라이언트, RLS 상 status 'card' 줄만 보인다).
// 표가 없거나(supabase/post-product-cards.sql 실행 전) 오류·쓸 수 없는 줄이면 null → 그 글은 예전처럼 쿠팡 다이나믹 배너.
// 화면 캐시는 글 화면과 같다 (하루, 카드를 고른 스크립트가 화면 갱신을 요청 — scripts/shop/post-cards.ts)

import type { ContextProductCard } from "./ads-config";
import { POST_CARDS_TABLE, POST_CARD_COLUMNS, toContextCard } from "./post-cards";
import { createServerClient } from "./supabase-server";

export async function loadPostCard(slug: string, section: string): Promise<ContextProductCard | null> {
  try {
    const { data, error } = await createServerClient()
      .from(POST_CARDS_TABLE)
      .select(POST_CARD_COLUMNS)
      .eq("slug", slug)
      .eq("section", section)
      .eq("status", "card")
      .maybeSingle();
    if (error || !data) return null;
    return toContextCard(data);
  } catch {
    return null;
  }
}
