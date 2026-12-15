// 표별 줄 수·크기 추정 (운영 점검 '표크기' — .github/workflows/ops-check.yml) — 읽기 전용.
// Supabase 무료 DB 한도(0.5GB)를 무엇이 차지하는지 보려고. REST 로는 실제 디스크 크기를 못 읽어서
// 줄 수(정확) × 표본 몇 줄의 평균 크기(JSON 길이)로 대략 추정한다 — 색인·빈 공간은 빠져 실제보다 작게 나온다.
// 로그가 공개라 표 이름·숫자만 찍는다 (내용·키 없음). 비밀값 표(shop_secrets)는 줄 수만.

import { createClient } from "@supabase/supabase-js";

const TABLES = [
  "board_top_signals", "bot_config", "candle_cache", "comments", "popular_coin_strategies", "post_likes", "post_product_cards",
  "post_reports", "posts", "profiles", "shared_backtests", "shop_config", "shop_post_views", "shop_posts", "shop_runs",
  "site_bar_stats", "site_visits", "social_content_pool", "social_posts", "suggestions", "user_strategies", "user_watchlist",
];
const SAMPLE = 5; // 크기 추정용 표본 줄 수 (전송량을 아끼려고 적게)
const DATE_COLUMNS: Record<string, string> = { site_visits: "visited_date", shop_post_views: "view_day", site_bar_stats: "stat_day" };

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)}MB`;

async function main() {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "", { auth: { persistSession: false } });
  const out: { table: string; rows: number; est: number; note: string }[] = [];
  for (const table of TABLES) {
    const head = await sb.from(table).select("*", { count: "exact", head: true });
    // 없는 표는 head 요청이 오류 대신 count null 로 온다 (본문이 없어서) → 0줄로 착각하지 않게
    if (head.error || head.count === null) {
      out.push({ table, rows: -1, est: 0, note: head.error ? `읽기 실패 (${head.error.code ?? head.error.message.slice(0, 40)})` : "표 없음 또는 읽기 실패" });
      continue;
    }
    const rows = head.count ?? 0;
    let est = 0;
    if (rows > 0) {
      const sample = await sb.from(table).select("*").limit(SAMPLE);
      const got = (sample.data ?? []) as unknown[];
      if (got.length) est = (got.reduce<number>((n, r) => n + Buffer.byteLength(JSON.stringify(r)), 0) / got.length) * rows;
    }
    let note = "";
    const dc = DATE_COLUMNS[table];
    if (dc && rows > 0) {
      const first = await sb.from(table).select(dc).order(dc, { ascending: true }).limit(1);
      const firstDay = (first.data?.[0] as Record<string, string> | undefined)?.[dc];
      if (firstDay) {
        const days = Math.max(1, Math.round((Date.now() - Date.parse(firstDay)) / 86_400_000));
        note = `첫 기록 ${firstDay} · 하루 약 ${Math.round(rows / days)}줄`;
      }
    }
    out.push({ table, rows, est, note });
  }
  out.sort((a, b) => b.est - a.est);
  const total = out.reduce((n, r) => n + r.est, 0);
  console.log(`표 내용 합계 추정 ${mb(total)} (색인·빈 공간 제외 — Supabase 화면의 DB 크기는 이보다 큼)`);
  for (const r of out) console.log(`- ${r.table}: ${r.rows < 0 ? "?" : r.rows.toLocaleString()}줄 · 약 ${mb(r.est)}${r.note ? ` · ${r.note}` : ""}`);
}

main().catch((e) => console.log(`점검 실패: ${e instanceof Error ? e.message : String(e)}`));
