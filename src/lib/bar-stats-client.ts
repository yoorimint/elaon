// 하단 순환 바 — 브라우저 쪽 (다음 바 고르기·노출/클릭 보내기·관리자 클릭률 읽기). 규칙은 ./bar-rotation.ts (순수 함수, 테스트 있음).
// SQL(supabase/site-bar-stats.sql) 실행 전에도 사이트가 깨지지 않게 보내기 실패는 조용히 무시한다.

import { supabase } from "./supabase";
import { BAR_TURN_KEY, aggregateBarStats, nextBarIndex, shouldSendBarEvent, type BarEventKind, type BarStatRecord, type BarStatRow } from "./bar-rotation";
import { getExcludeSetting } from "./shop-views-client";
import { kstDay } from "./shop-views";

/** 이번 화면에 보여 줄 바 번호를 정하고 기억한다 (저장소를 못 쓰면 매번 무작위) */
export function takeNextBarIndex(count: number): number {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(BAR_TURN_KEY);
  } catch {
    // 시크릿 창 등
  }
  const i = nextBarIndex(raw, count);
  try {
    if (i >= 0) window.localStorage.setItem(BAR_TURN_KEY, String(i));
  } catch {
    // 저장 못 해도 넘어간다
  }
  return i;
}

/** 노출·클릭 1번 보내기. 로봇·이 기기 제외면 안 보낸다 (관리자 로그인은 DB 함수가 거른다) */
export function sendBarEvent(barId: string, kind: BarEventKind): void {
  if (!shouldSendBarEvent(navigator.userAgent, getExcludeSetting())) return;
  void Promise.resolve(supabase.rpc("site_bar_event", { p_bar: barId, p_kind: kind })).catch(() => {
    // 집계는 부차적 기능 — 조용히 무시
  });
}

/** 관리자 대시보드: 바별 오늘·7일·30일 노출·클릭. 표가 없거나(SQL 실행 전) 못 읽으면 오류를 던진다 — 화면이 안내 */
export async function getBarStats(bars: readonly { id: string; label: string }[], now: Date = new Date()): Promise<BarStatRow[]> {
  const today = kstDay(now);
  const from = new Date(Date.parse(`${today}T00:00:00Z`) - 29 * 86_400_000).toISOString().slice(0, 10);
  const { data, error } = await supabase.from("site_bar_stats").select("bar_id, stat_day, shows, clicks").gte("stat_day", from).limit(5000);
  if (error) throw new Error(`배너 집계를 못 읽었어요 (supabase/site-bar-stats.sql 을 실행했는지 확인): ${error.message}`);
  return aggregateBarStats((data ?? []) as BarStatRecord[], bars, today);
}
