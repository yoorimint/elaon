-- 방문 기록 보관 기간 (2026-12-15 사장님 결정 — Supabase 무료 DB 0.5GB 한도 안에서 오래 버티게)
-- Supabase SQL Editor 에서 한번에 실행 (여러 번 실행해도 안전). 먼저 supabase/community.sql 이 실행돼 있어야 한다 (site_visits).
--
-- 무엇을 하나
--  - site_visits(방문자 1명·하루 1줄)는 하루 약 240줄씩 쌓인다 (로봇 포함). 90일 지난 줄은
--    날짜별 요약(site_visit_daily: 방문자 수·조회 수·로그인 방문자 수)만 남기고 지운다.
--  - 매일 한국시간 새벽 4시 10분에 자동으로 (pg_cron 작업 'site-visit-retention').
--  - 관리자 화면 통계는 최근 14일(추이)·30일(유입 경로·첫 화면)만 읽어서 90일 보관이면 그대로 나온다.
--  - 헤더의 누적 방문자 수(get_visit_counters)가 줄지 않게, 지우기 전에 "지우는 줄에만 있던 방문자 수"를
--    site_visit_totals.archived_uniques 에 더해 두고 누적 = 그 값 + 남은 줄의 방문자 수로 센다.
--    (90일 넘게 안 오다가 다시 온 방문자는 한 번 더 세질 수 있다 — 누적 숫자가 아주 조금 커지는 쪽)
--  - 줄을 지워도 DB 파일이 바로 작아지지는 않지만, 빈 공간을 새 기록이 다시 쓰므로 더 커지지 않는다.

-- 1) 날짜별 요약 (관리자만 읽기 — 쓰기는 아래 함수만)
create table if not exists public.site_visit_daily (
  visited_date date primary key,
  uniques integer not null,
  views integer not null,
  logged_in integer not null default 0,
  archived_at timestamptz not null default now()
);
alter table public.site_visit_daily enable row level security;
revoke insert, update, delete on public.site_visit_daily from anon, authenticated;
drop policy if exists site_visit_daily_admin_read on public.site_visit_daily;
create policy site_visit_daily_admin_read on public.site_visit_daily for select using (public.is_admin());

-- 2) 지운 줄의 누적 방문자 수 (한 줄짜리, 함수만 읽고 쓴다)
create table if not exists public.site_visit_totals (
  id int primary key default 1 check (id = 1),
  archived_uniques bigint not null default 0,
  updated_at timestamptz not null default now()
);
insert into public.site_visit_totals (id) values (1) on conflict (id) do nothing;
alter table public.site_visit_totals enable row level security;
revoke all on public.site_visit_totals from anon, authenticated;

-- 3) 정리 함수: p_keep_days 일보다 오래된 방문 줄을 요약하고 지운다. 지운 줄 수를 돌려준다.
--    관리자 통계가 30일을 읽으므로 35일보다 짧게는 못 한다.
create or replace function public.archive_old_visits(p_keep_days int default 90)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_cut date;
  v_new bigint;
  v_deleted integer;
begin
  if p_keep_days is null or p_keep_days < 35 then
    raise exception 'keep_days 는 35 이상이어야 함 (관리자 통계가 30일을 읽음)';
  end if;
  v_cut := (now() at time zone 'Asia/Seoul')::date - p_keep_days;

  insert into public.site_visit_daily (visited_date, uniques, views, logged_in)
    select v.visited_date, count(*)::int, coalesce(sum(v.visit_count), 0)::int, count(v.user_id)::int
    from public.site_visits v
    where v.visited_date < v_cut
    group by v.visited_date
  on conflict (visited_date) do nothing;

  select count(distinct o.client_id) into v_new
  from public.site_visits o
  where o.visited_date < v_cut
    and not exists (select 1 from public.site_visits k where k.client_id = o.client_id and k.visited_date >= v_cut);

  update public.site_visit_totals set archived_uniques = archived_uniques + v_new, updated_at = now() where id = 1;

  delete from public.site_visits where visited_date < v_cut;
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;
revoke execute on function public.archive_old_visits(int) from public, anon, authenticated;

-- 4) 헤더 방문자 카운터: 누적 = 지운 줄의 누적 + 남은 줄의 방문자 수 (반환 모양은 예전과 같음)
create or replace function public.get_visit_counters()
returns table (today_uniques bigint, total_uniques bigint)
language sql stable security definer set search_path = public as $$
  select
    (select count(*)::bigint from public.site_visits where visited_date = (now() at time zone 'Asia/Seoul')::date) as today_uniques,
    (coalesce((select archived_uniques from public.site_visit_totals where id = 1), 0)
      + (select count(distinct client_id) from public.site_visits))::bigint as total_uniques;
$$;
grant execute on function public.get_visit_counters() to anon, authenticated;

-- 5) 매일 한국시간 04:10 (UTC 19:10) 자동 정리. 같은 이름이 있으면 지우고 다시
select cron.unschedule(jobid) from cron.job where jobname = 'site-visit-retention';
select cron.schedule('site-visit-retention', '10 19 * * *', $$select public.archive_old_visits(90)$$);

-- 6) 확인: 작업 1줄(active = true)이 보이면 끝. 첫 정리는 오늘 새벽 4시 10분 (지금 바로 하려면: select public.archive_old_visits(90);)
select jobid, jobname, schedule, active from cron.job where jobname = 'site-visit-retention';
