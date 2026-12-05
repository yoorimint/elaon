// 하단 순환 바(사주데이·갤럭시 S26·아이폰 듀오 — 목록은 src/lib/ads-config.ts ROTATING_BARS) 규칙.
// 순수 함수만 (브라우저·관리자 화면·테스트 공용, 외부 호출 없음). 테스트: scripts/shop/site-bar.test.ts
//  - 순서: 같은 브라우저가 화면을 열 때마다 다음 바. 처음 온 방문자(기록 없음·깨짐)는 무작위 시작
//  - 집계: 노출(show)·클릭(click)을 바·날짜(한국시간)별 숫자로만 (supabase/site-bar-stats.sql). 로봇·"이 기기 제외" 브라우저는 안 보낸다
//    (관리자 로그인은 DB 함수가 한 번 더 거른다)

import { isBotUserAgent, type ExcludeSetting } from "./shop-views";

// localStorage: 지난번에 보여 준 바 번호 (이름에 ad·banner 를 쓰지 않는다 — 광고 차단 필터)
export const BAR_TURN_KEY = "eloan_bar_turn_v1";

/** 지난번 번호(저장된 원문) → 이번에 보여 줄 번호. 기록이 없거나 이상하면 무작위 시작 */
export function nextBarIndex(raw: string | null | undefined, count: number, random: () => number = Math.random): number {
  if (count <= 0) return -1;
  if (raw && /^\d{1,3}$/.test(raw)) return (Number(raw) + 1) % count;
  return Math.min(count - 1, Math.floor(random() * count));
}

export type BarEventKind = "show" | "click";

// 바 id 모양 (DB 함수도 같은 규칙으로 거른다)
export const BAR_ID_PATTERN = /^[a-z0-9_]{1,40}$/;

/** 이 브라우저에서 노출·클릭을 보낼지 (로봇·이 기기 제외면 안 보냄) */
export function shouldSendBarEvent(userAgent: string | null | undefined, exclude: ExcludeSetting): boolean {
  return !isBotUserAgent(userAgent) && exclude !== "on";
}

// ===== 관리자 화면: 클릭률 =====
export type BarStatRecord = { bar_id: string; stat_day: string; shows: number | string | null; clicks: number | string | null };
export type BarCount = { shows: number; clicks: number };
export type BarStatRow = { id: string; label: string; today: BarCount; week: BarCount; month: BarCount };

const DAY_MS = 86_400_000;
const dayBefore = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) - n * DAY_MS).toISOString().slice(0, 10);
const empty = (): BarCount => ({ shows: 0, clicks: 0 });

/**
 * 날짜별 기록 → 바마다 오늘·최근 7일·최근 30일 노출·클릭 합계.
 * bars 순서대로 (기록이 없어도 줄은 나옴), 목록에서 빠진 예전 바는 기록이 있을 때만 뒤에 붙인다.
 */
export function aggregateBarStats(records: BarStatRecord[], bars: readonly { id: string; label: string }[], today: string): BarStatRow[] {
  const weekFrom = dayBefore(today, 6);
  const monthFrom = dayBefore(today, 29);
  const rows = new Map<string, BarStatRow>(bars.map((b) => [b.id, { id: b.id, label: b.label, today: empty(), week: empty(), month: empty() }]));
  for (const r of records) {
    if (r.stat_day < monthFrom || r.stat_day > today) continue;
    const shows = Number(r.shows) || 0;
    const clicks = Number(r.clicks) || 0;
    const row = rows.get(r.bar_id) ?? { id: r.bar_id, label: `${r.bar_id} (지금은 안 씀)`, today: empty(), week: empty(), month: empty() };
    const add = (c: BarCount) => {
      c.shows += shows;
      c.clicks += clicks;
    };
    add(row.month);
    if (r.stat_day >= weekFrom) add(row.week);
    if (r.stat_day === today) add(row.today);
    rows.set(r.bar_id, row);
  }
  return [...rows.values()];
}

/** 클릭률 글자: 노출 0 이면 "-" , 아니면 소수 첫째 자리 % */
export function clickRateText(c: BarCount): string {
  if (c.shows <= 0) return "-";
  return `${((c.clicks / c.shows) * 100).toFixed(1)}%`;
}
