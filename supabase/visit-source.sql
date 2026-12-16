-- 어드민 방문 통계: 유입 경로 TOP · 랜딩 페이지 TOP (최근 30일)
-- Supabase SQL Editor 에서 이 파일 전체를 한 번 실행하면 된다 (함수만 바꿈, 표·기록은 그대로).
--
-- 12/16 바뀐 점 (src/lib/visit-source.ts 와 짝)
--  - 브라우저가 로봇이면 아예 기록하지 않는다 (예전 기록에는 로봇이 섞여 있어 30일이 지나야 다 빠진다).
--  - 이전 주소가 비었는데 앱 안 브라우저면 referrer 에 "app://naver" 처럼 남긴다
--    → 여기서 "(앱) naver" 로 보여 주고, 진짜 빈 값만 "(직접 방문)".

-- 유입 표시 이름: https 주소면 호스트, app:// 면 "(앱) 이름", 비었으면 "(직접 방문)"
create or replace function public.visit_source_label(p_referrer text)
returns text language sql immutable as $$
  select case
    when p_referrer like 'app://%' then '(앱) ' || substring(p_referrer from '^app://([^/]+)')
    else coalesce(nullif(substring(p_referrer from '^https?://([^/]+)'), ''), '(직접 방문)')
  end
$$;

-- ===== 어드민: 유입 경로 TOP =====
-- 자기 도메인(eloan.kr) 내부 이동은 제외.
create or replace function public.admin_referrer_stats()
returns table (
  referrer_domain text,
  visits bigint,
  uniques bigint
) language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized'; end if;
  return query
  select
    sub.domain as referrer_domain,
    sum(sub.visit_count)::bigint as visits,
    count(distinct sub.client_id)::bigint as uniques
  from (
    select v.client_id, v.visit_count, public.visit_source_label(v.referrer) as domain
    from public.site_visits v
    where v.visited_date >= ((now() AT TIME ZONE 'Asia/Seoul')::date - 29)
  ) sub
  where sub.domain <> 'eloan.kr' and sub.domain not like '%.eloan.kr'
  group by sub.domain
  order by visits desc
  limit 20;
end;
$$;
grant execute on function public.admin_referrer_stats() to authenticated;

-- ===== 어드민: 랜딩 페이지 TOP (외부 유입만 — 검색·링크·앱) =====
create or replace function public.admin_landing_stats()
returns table (
  landing_path text,
  visits bigint,
  uniques bigint
) language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized'; end if;
  return query
  select
    coalesce(v.landing_path, '(알 수 없음)') as landing_path,
    sum(v.visit_count)::bigint as visits,
    count(distinct v.client_id)::bigint as uniques
  from public.site_visits v
  where v.visited_date >= ((now() AT TIME ZONE 'Asia/Seoul')::date - 29)
    and v.referrer is not null
    and public.visit_source_label(v.referrer) <> 'eloan.kr'
    and public.visit_source_label(v.referrer) not like '%.eloan.kr'
  group by v.landing_path
  order by visits desc
  limit 20;
end;
$$;
grant execute on function public.admin_landing_stats() to authenticated;
