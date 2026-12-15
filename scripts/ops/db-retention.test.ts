// DB 용량 관리 회귀 테스트 (2026-12-15 사장님 결정 — Supabase 무료 DB 0.5GB 한도)
//  - 방문 기록 90일 보관(날짜별 요약 남김) + 매일 자동 정리, 헤더 누적 방문자 수는 줄지 않게
//  - 안 쓰는 백테스트 공유 표(shared_backtests) 삭제 — 사이트 코드가 다시 쓰지 않게
//  실행: npm run test:shop (이 파일만: npx tsx --tsconfig tsconfig.json scripts/ops/db-retention.test.ts)

import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (...p: string[]) => readFileSync(join(root, ...p), "utf8");
let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

test("방문 기록 보관: 90일, 35일 미만 거부, 요약 후 지우기, 매일 자동, 실행 권한은 막힘", () => {
  const sql = read("supabase", "visit-retention.sql");
  assert.match(sql, /archive_old_visits\(p_keep_days int default 90\)/);
  assert.match(sql, /p_keep_days < 35/, "관리자 통계가 30일을 읽으니 35일 미만은 거부");
  // 요약 → 누적 더하기 → 지우기 순서
  const i = (s: string) => sql.indexOf(s);
  assert.ok(i("insert into public.site_visit_daily") < i("update public.site_visit_totals") && i("update public.site_visit_totals") < i("delete from public.site_visits"));
  assert.match(sql, /cron\.schedule\('site-visit-retention', '10 19 \* \* \*', \$\$select public\.archive_old_visits\(90\)\$\$\)/);
  assert.match(sql, /revoke execute on function public\.archive_old_visits\(int\) from public, anon, authenticated/);
  assert.match(sql, /revoke all on public\.site_visit_totals from anon, authenticated/);
});

test("헤더 누적 방문자: 지운 줄의 누적 + 남은 줄 (반환 모양은 예전과 같음)", () => {
  const sql = read("supabase", "visit-retention.sql");
  assert.match(sql, /returns table \(today_uniques bigint, total_uniques bigint\)/);
  assert.match(sql, /archived_uniques from public\.site_visit_totals[\s\S]*\+ \(select count\(distinct client_id\) from public\.site_visits\)/);
  // 사이트가 읽는 이름이 그대로
  assert.match(read("src", "lib", "site-stats.ts"), /rpc\("get_visit_counters"\)[\s\S]*total_uniques/);
});

test("관리자 방문 통계는 보관 기간(90일) 안의 기간만 읽는다", () => {
  const sql = read("supabase", "community.sql");
  const days = [...sql.matchAll(/visited_date >= \(\(now\(\) AT TIME ZONE 'Asia\/Seoul'\)::date - (\d+)\)/g)].map((m) => Number(m[1]));
  assert.ok(days.length >= 3);
  for (const d of days) assert.ok(d < 35, `${d}일 전까지 읽는 통계 — 보관 기간보다 길면 숫자가 줄어든다`);
});

test("백테스트 공유 표 삭제: SQL 이 표·함수를 지우고, 사이트 코드는 이 표를 쓰지 않는다", () => {
  const sql = read("supabase", "drop-shared-backtests.sql");
  assert.match(sql, /drop table if exists public\.shared_backtests cascade;/);
  assert.match(sql, /drop function if exists public\.increment_view\(text\);/);
  assert.match(read("supabase", "schema.sql"), /다시 실행하지 않는다/);
  const used = walk(join(root, "src")).filter((f) => /\.(ts|tsx)$/.test(f) && /shared_backtests|increment_view/.test(readFileSync(f, "utf8")));
  assert.deepEqual(used, [], "사이트 코드가 지운 표를 쓰면 안 됨");
});

console.log(`\nDB 용량 관리 테스트 ${passed}개 통과`);
