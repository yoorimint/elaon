-- 예전 백테스트 공유 기록 지우기 (2026-12-15 사장님 결정, 한 번만 실행 — 되돌릴 수 없음)
-- Supabase SQL Editor 에서 실행. 여러 번 실행해도 안전 (없으면 아무 일도 안 함).
--
-- 왜: shared_backtests 9,591줄(2026-04-17 ~ 11-15)이 무료 DB 0.5GB 의 절반 가까이를 차지하는데
--     지금 사이트에는 이 표를 쓰는 화면·코드가 없다 (src 에서 참조 0). 게다가 "누구나 넣기" 정책이 열려 있어
--     누가 쓰레기를 넣으면 DB 를 채울 수 있었다 → 표째 지운다 (표를 지우면 디스크 공간이 바로 돌아온다).
-- 같이 없어지는 것: 조회수 함수 increment_view, 커뮤니티 글(posts)의 backtest_slug → 이 표 연결(외래키).
--     posts.backtest_slug 칸 자체와 값은 그대로 남는다.
-- supabase/schema.sql 의 shared_backtests 부분은 다시 실행하지 않는다 (다시 실행하면 빈 표가 다시 생김).

drop function if exists public.increment_view(text);
drop table if exists public.shared_backtests cascade;
