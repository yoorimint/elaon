// 글 맞춤 상품 카드 — 저장 표(supabase/post-product-cards.sql) 한 줄을 화면용 카드로 바꾸는 순수 함수 (네트워크·DB 없음 — 테스트에서 그대로 부른다).
// 표 읽기는 src/lib/post-cards-server.ts, 카드 고르기(쿠팡 검색·AI)는 scripts/shop/post-cards.ts, 화면은 src/components/ContextProductCard.tsx.
// 규칙
//  - 화면에 내는 것은 status 'card' 줄만 ('none' = 맞는 상품이 없어 그 글은 쿠팡 다이나믹 배너 그대로)
//  - 링크는 우리 쿠팡 파트너스 단축 링크(link.coupang.com/a/…)만. 아니면 카드를 내지 않는다 (다른 계정·일반 링크가 실리지 않게)
//  - 사진·이름이 없으면 카드를 내지 않는다 → 그 글은 다이나믹 배너

import type { ContextProductCard } from "./ads-config";

export const POST_CARDS_TABLE = "post_product_cards";

// 화면이 읽는 칸 (reason·keyword 같은 기록용 칸은 읽지 않는다)
export const POST_CARD_COLUMNS = "product_id,name,image_url,href";

// 우리 파트너스 단축 링크 모양 (사장님 요구: 이 모양이 아니면 저장도, 화면 표시도 하지 않는다)
export const CARD_HREF_PATTERN = /^https:\/\/link\.coupang\.com\/a\/[A-Za-z0-9]+$/;

export type PostCardStatus = "card" | "none";

// 표 한 줄 (supabase/post-product-cards.sql)
export type PostCardRow = {
  slug: string;
  section: string;
  status: PostCardStatus;
  keyword: string | null;
  product_id: number | null;
  name: string | null;
  image_url: string | null;
  href: string | null;
  reason: string | null;
};

const text = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");

// 사진 주소: 사이트 안 경로(/img/…) 또는 https 주소(Supabase 저장소)만
function imageSrc(v: unknown): string | null {
  const s = text(v);
  if (/^\/(?!\/)\S+$/.test(s)) return s;
  return /^https:\/\/\S+$/i.test(s) ? s : null;
}

export const cardAlt = (name: string) => `${name} — 쿠팡에서 보기`;

// 표에서 읽은 줄(모양을 믿지 않음) → 카드. 쓸 수 없으면 null (그 글은 다이나믹 배너)
export function toContextCard(row: unknown): ContextProductCard | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const href = text(r.href);
  const name = text(r.name);
  const src = imageSrc(r.image_url);
  const productId = typeof r.product_id === "number" ? r.product_id : typeof r.product_id === "string" ? Number(r.product_id) : NaN;
  if (!CARD_HREF_PATTERN.test(href) || !name || !src || !Number.isSafeInteger(productId) || productId <= 0) return null;
  return { productId, name, href, src, alt: cardAlt(name) };
}
