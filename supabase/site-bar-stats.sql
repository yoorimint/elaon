-- 하단 순환 바(사주데이·갤럭시 S26·아이폰 듀오 — src/lib/ads-config.ts ROTATING_BARS) 노출·클릭 수
-- 관리자 대시보드(/admin)에 바별 오늘·7일·30일 노출·클릭·클릭률.
-- Supabase SQL Editor 에서 한번에 실행 (여러 번 실행해도 안전). community.sql(is_admin) 다음에 실행.
--
-- 저장: 바·날짜(한국시간)별 집계 숫자만. IP·브라우저 식별값 같은 개인정보는 저장하지 않는다.
-- 증가: site_bar_event(바 id, 'show'|'click') — 누구나(비로그인 포함) 부를 수 있지만
--       · 관리자로 로그인된 상태면 안 오른다 (사장님 본인 제외)
--       · 검색 로봇·수집기(user-agent)는 안 오른다 — 패턴은 supabase/shop-views.sql·src/lib/shop-views.ts BOT_UA_PATTERN 과 같음 (테스트가 확인)
--       · 바 id 는 소문자·숫자·_ 40자까지만 (목록에 없는 바는 화면이 보내지 않는다)
-- 읽기: 관리자만 (표를 직접 select — 관리자 읽기 정책)

create table if not exists public.site_bar_stats (
  bar_id text not null check (bar_id ~ '^[a-z0-9_]{1,40}$'),
  stat_day date not null,
  shows integer not null default 0 check (shows >= 0),
  clicks integer not null default 0 check (clicks >= 0),
  primary key (bar_id, stat_day)
);

alter table public.site_bar_stats enable row level security;
-- 직접 쓰기는 막고(아래 함수로만 증가), 읽기는 관리자만
revoke insert, update, delete on public.site_bar_stats from anon, authenticated;
drop policy if exists site_bar_stats_admin_read on public.site_bar_stats;
create policy site_bar_stats_admin_read on public.site_bar_stats
  for select to authenticated using (public.is_admin());

-- ===== 노출·클릭 1번 =====
create or replace function public.site_bar_event(p_bar text, p_kind text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_headers text;
  v_ua text;
begin
  if p_bar is null or p_bar !~ '^[a-z0-9_]{1,40}$' then return; end if;
  if p_kind is null or p_kind not in ('show', 'click') then return; end if;

  -- 사장님 본인(관리자 로그인) 제외
  if public.is_admin() then return; end if;

  -- 로봇 제외: API 요청 헤더의 user-agent. 헤더 정보가 아예 없으면(SQL Editor 등 직접 실행) 이 확인은 건너뛴다.
  begin
    v_headers := nullif(current_setting('request.headers', true), '');
    v_ua := coalesce(v_headers::json ->> 'user-agent', '');
  exception when others then
    v_headers := null;
    v_ua := '';
  end;
  if v_headers is not null then
    if btrim(v_ua) = '' then return; end if;
    if v_ua ~* 'bot|crawl|spider|slurp|yeti|daum/|daumoa|scrap|headless|lighthouse|preview|facebookexternalhit|embedly|curl|wget|python|httpclient|okhttp|axios|node-fetch|go-http|java/|phantom|puppeteer|playwright|selenium' then
      return;
    end if;
  end if;

  insert into public.site_bar_stats (bar_id, stat_day, shows, clicks)
  values (p_bar, (now() at time zone 'Asia/Seoul')::date, case when p_kind = 'show' then 1 else 0 end, case when p_kind = 'click' then 1 else 0 end)
  on conflict (bar_id, stat_day)
  do update set shows = public.site_bar_stats.shows + excluded.shows,
                clicks = public.site_bar_stats.clicks + excluded.clicks;
end;
$$;
revoke execute on function public.site_bar_event(text, text) from public;
grant execute on function public.site_bar_event(text, text) to anon, authenticated;
