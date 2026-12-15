-- 글 맞춤 상품 카드 (생활정보 글 "첫 문단 아래" 쿠팡 배너 대신 — src/components/ContextProductCard.tsx)
-- Supabase SQL Editor 에서 한번에 실행 (여러 번 실행해도 안전).
--
-- 글 하나(slug + 섹션)에 줄 하나.
--   status 'card' : 카드를 보여 준다 (상품 번호·이름·사진·우리 파트너스 단축 링크)
--   status 'none' : 이번에 카드를 못 만들었다 → 그 글은 쿠팡 다이나믹 배너 그대로. reason 에 이유. 7일마다 자동으로 다시 고른다 (scripts/shop/post-cards-core.ts noneDueForRetry)
-- 쓰기: GitHub Actions "shop post cards" (scripts/shop/post-cards.ts — service role) 만. 브라우저·관리자 화면에서는 쓸 수 없다.
-- 읽기: 누구나, status 'card' 줄만 (글 화면이 anon 키로 읽음 — src/lib/post-cards-server.ts)
-- 이 SQL 을 실행하기 전에는 사이트가 모든 글에 예전처럼 다이나믹 배너를 보여 주고, 스크립트는 아무것도 하지 않고 끝난다.
-- 어떤 글을 다시 고르게 하려면 그 줄을 지우면 된다: delete from public.post_product_cards where slug = '글주소' and section = 'info';

create table if not exists public.post_product_cards (
  slug text not null,
  section text not null default 'info' check (section in ('info', 'blog')),
  status text not null check (status in ('card', 'none')),
  keyword text, -- 쿠팡 검색어 (AI 가 정함. none 이면 없을 수 있음)
  product_id bigint, -- 쿠팡 상품 번호
  name text, -- 카드에 보일 이름 (쿠팡 상품명의 첫 쉼표 앞 — 효능 문구를 지어 넣지 않는다)
  image_url text, -- 상품 사진 (저장소 shop-images/cards/<상품번호>.webp 또는 사이트 안 /img/…)
  href text, -- 우리 쿠팡 파트너스 단축 링크
  reason text, -- 고른 이유·안 고른 이유 (기록용 — 화면에는 안 나옴)
  picked_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (slug, section),
  -- 카드 줄은 화면에 필요한 값이 다 있고 링크가 우리 파트너스 단축 링크 모양이어야 한다 (사이트도 한 번 더 확인)
  constraint post_product_cards_card_fields check (
    status <> 'card'
    or (product_id is not null and coalesce(btrim(name), '') <> '' and coalesce(btrim(image_url), '') <> ''
        and href ~ '^https://link\.coupang\.com/a/[A-Za-z0-9]+$')
  )
);

alter table public.post_product_cards enable row level security;
-- 직접 쓰기는 막는다 (service role 은 RLS 를 거치지 않아 스크립트만 쓸 수 있다)
revoke insert, update, delete on public.post_product_cards from anon, authenticated;
drop policy if exists post_product_cards_public_read on public.post_product_cards;
create policy post_product_cards_public_read on public.post_product_cards
  for select to anon, authenticated using (status = 'card');

-- 시험 카드 (2026-12-15 손으로 고름): 무선마우스 커서 튐 글 — 첫 문단이 "깨끗한 마우스패드 위에서 움직여 보세요"
-- 쿠팡 상품 1758732885 (그리디파머스 가죽 마우스패드). 이미 줄이 있으면 그대로 둔다
insert into public.post_product_cards (slug, section, status, keyword, product_id, name, image_url, href, reason)
values (
  '20261202-a6c6bd', 'info', 'card', '마우스패드', 1758732885, '그리디파머스 가죽 마우스패드',
  '/img/card-mouse-pad.webp', 'https://link.coupang.com/a/juvwJ7v5Nc', '2026-12-15 시험 카드 (손으로 고름)'
)
on conflict (slug, section) do nothing;
