// 하단 순환 바(자리·배너 목록은 src/lib/ads-config.ts BAR_SLOTS) 규칙.
// 순수 함수만 (브라우저·관리자 화면·테스트 공용, 외부 호출 없음). 테스트: scripts/shop/site-bar.test.ts
//  - 순서: 같은 브라우저가 화면을 열 때마다 다음 차례(turn). 자리는 turn 을 자리 수로 나눈 나머지,
//    자리 안 배너는 그 자리 차례가 몇 번째인지로 고른다 → 자리끼리 같은 횟수, 자리 안 배너끼리도 같은 횟수.
//    처음 온 방문자(기록 없음·깨짐)는 무작위 시작
//  - 집계: 노출(show)·클릭(click)을 배너·날짜(한국시간)별 숫자로만 (supabase/site-bar-stats.sql). 로봇·"이 기기 제외" 브라우저는 안 보낸다
//    (관리자 로그인은 DB 함수가 한 번 더 거른다)

import { isBotUserAgent, type ExcludeSetting } from "./shop-views";

// localStorage: 지난번 차례 번호 (이름에 ad·banner 를 쓰지 않는다 — 광고 차단 필터)
// v2: 바 번호 대신 계속 늘어나는 차례 번호 (자리 안 배너 순환에 필요)
export const BAR_TURN_KEY = "eloan_bar_turn_v2";

// 차례 번호 상한 — 넘으면 0 부터 (저장 값이 끝없이 커지지 않게)
export const BAR_TURN_LIMIT = 1_000_000;
// 처음 온 방문자의 무작위 시작 범위 — 자리·배너 수(1~6) 어느 조합이든 고르게 나뉘는 수
const RANDOM_START_RANGE = 720;

/** 지난번 차례(저장된 원문) → 이번 차례. 기록이 없거나 이상하면 무작위 시작 */
export function nextBarTurn(raw: string | null | undefined, random: () => number = Math.random): number {
  if (raw && /^\d{1,7}$/.test(raw)) return (Number(raw) + 1) % BAR_TURN_LIMIT;
  return Math.min(RANDOM_START_RANGE - 1, Math.floor(random() * RANDOM_START_RANGE));
}

/** 차례 → [자리 번호, 자리 안 배너 번호]. 자리 크기 목록(slotSizes)이 비었으면 null */
export function barAtTurn(turn: number, slotSizes: readonly number[]): [number, number] | null {
  const slots = slotSizes.length;
  if (slots === 0) return null;
  const slot = turn % slots;
  const size = slotSizes[slot];
  if (!size || size <= 0) return null;
  return [slot, Math.floor(turn / slots) % size];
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
/** kind: slot = 배너 여러 개인 자리의 합계 줄, bar = 배너 한 줄(sub 면 자리 아래 들여쓰기), old = 지금은 안 쓰는 예전 배너 */
export type BarStatRow = { id: string; label: string; kind: "slot" | "bar" | "old"; sub: boolean; today: BarCount; week: BarCount; month: BarCount };
export type SlotLike = { id: string; label: string; bars: readonly { id: string; label: string }[] };

const DAY_MS = 86_400_000;
const dayBefore = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) - n * DAY_MS).toISOString().slice(0, 10);
const empty = (): BarCount => ({ shows: 0, clicks: 0 });
const addTo = (a: BarCount, b: BarCount) => {
  a.shows += b.shows;
  a.clicks += b.clicks;
};

/**
 * 날짜별 기록 → 오늘·최근 7일·최근 30일 노출·클릭 합계.
 * 자리 순서대로: 배너가 하나인 자리는 배너 한 줄, 여러 개인 자리는 합계 줄 + 배너 줄들 (기록이 없어도 줄은 나옴).
 * 목록에서 빠진 예전 배너는 기록이 있을 때만 맨 뒤에 "(지금은 안 씀)".
 */
export function aggregateBarStats(records: BarStatRecord[], slots: readonly SlotLike[], today: string): BarStatRow[] {
  const weekFrom = dayBefore(today, 6);
  const monthFrom = dayBefore(today, 29);
  const newRow = (id: string, label: string, kind: BarStatRow["kind"], sub: boolean): BarStatRow => ({ id, label, kind, sub, today: empty(), week: empty(), month: empty() });

  const out: BarStatRow[] = [];
  const barRows = new Map<string, BarStatRow>();
  const slotOf = new Map<string, BarStatRow>(); // 배너 id → 자리 합계 줄
  for (const slot of slots) {
    const multi = slot.bars.length > 1;
    const slotRow = multi ? newRow(slot.id, `${slot.label} (합계)`, "slot", false) : null;
    if (slotRow) out.push(slotRow);
    for (const b of slot.bars) {
      const row = newRow(b.id, b.label, "bar", multi);
      out.push(row);
      barRows.set(b.id, row);
      if (slotRow) slotOf.set(b.id, slotRow);
    }
  }

  const old = new Map<string, BarStatRow>();
  for (const r of records) {
    if (r.stat_day < monthFrom || r.stat_day > today) continue;
    const c: BarCount = { shows: Number(r.shows) || 0, clicks: Number(r.clicks) || 0 };
    let row = barRows.get(r.bar_id) ?? old.get(r.bar_id);
    if (!row) {
      row = newRow(r.bar_id, `${r.bar_id} (지금은 안 씀)`, "old", false);
      old.set(r.bar_id, row);
    }
    for (const target of [row, slotOf.get(r.bar_id)]) {
      if (!target) continue;
      addTo(target.month, c);
      if (r.stat_day >= weekFrom) addTo(target.week, c);
      if (r.stat_day === today) addTo(target.today, c);
    }
  }
  return [...out, ...old.values()];
}

/** 클릭률 글자: 노출 0 이면 "-" , 아니면 소수 첫째 자리 % */
export function clickRateText(c: BarCount): string {
  if (c.shows <= 0) return "-";
  return `${((c.clicks / c.shows) * 100).toFixed(1)}%`;
}
