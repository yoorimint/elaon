// 하단 순환 바(사주데이·갤럭시 S26·아이폰 듀오) 회귀 테스트 — 2026-12-05 사장님 결정
//  - 쇼핑 글·관리자 화면을 뺀 모든 화면에 차례대로 돌려 띄우고, 노출·클릭을 세서 관리자 화면에 클릭률
//  실행: npm run test:shop (이 파일만: npx tsx --tsconfig tsconfig.json scripts/shop/site-bar.test.ts)

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { BottomBarShell } from "@/components/CoupangBottomBanner";
import { COUPANG_DISCLOSURE, ROTATING_BARS } from "@/lib/ads-config";
import { BAR_ID_PATTERN, aggregateBarStats, clickRateText, nextBarIndex, shouldSendBarEvent } from "@/lib/bar-rotation";
import { BOT_UA_PATTERN } from "@/lib/shop-views";

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

const root = process.cwd();
const read = (...p: string[]) => readFileSync(join(root, ...p), "utf8");
const CHROME_UA = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";

async function main() {
  await test("순서: 화면을 열 때마다 다음 바 (끝나면 처음으로), 처음 온 방문자·깨진 기록은 무작위 시작", () => {
    assert.equal(nextBarIndex("0", 3), 1);
    assert.equal(nextBarIndex("1", 3), 2);
    assert.equal(nextBarIndex("2", 3), 0);
    assert.equal(nextBarIndex("7", 3), 2); // 바 수가 줄어든 뒤의 예전 기록도 범위 안으로
    // 기록 없음·깨짐 → 무작위 (첫 화면만 보고 나가는 방문자가 많아 첫 바에 몰리지 않게)
    for (const raw of [null, undefined, "", "x", "-1", "1.5", "99999"]) {
      assert.equal(nextBarIndex(raw, 3, () => 0), 0, String(raw));
      assert.equal(nextBarIndex(raw, 3, () => 0.5), 1, String(raw));
      assert.equal(nextBarIndex(raw, 3, () => 0.9999), 2, String(raw));
    }
    assert.equal(nextBarIndex(null, 3, () => 1), 2); // random 이 1 을 줘도 범위 안
    assert.equal(nextBarIndex("0", 0), -1);
    // 세 바가 같은 횟수로 돈다
    const seen = [0, 0, 0];
    let raw: string | null = null;
    for (let i = 0; i < 30; i++) {
      const n = nextBarIndex(raw, 3, () => 0.4);
      seen[n]++;
      raw = String(n);
    }
    assert.deepEqual(seen, [10, 10, 10]);
  });

  await test("바 목록: 사주데이 → 갤럭시 S26 → 아이폰 듀오, id·링크·이미지(640px)·고지 대상이 맞다", async () => {
    assert.deepEqual(ROTATING_BARS.map((b) => b.id), ["sajuday", "galaxy_s26", "iphone_duo"]);
    assert.equal(new Set(ROTATING_BARS.map((b) => b.id)).size, ROTATING_BARS.length, "id 중복 없음");
    for (const b of ROTATING_BARS) {
      assert.match(b.id, BAR_ID_PATTERN, b.id);
      assert.ok(b.label && b.alt, b.id);
      // 광고 차단 필터에 걸리지 않게 이미지 파일 이름에 ad·banner 금지
      assert.ok(!/ad|banner/i.test(b.src.split("/").pop() ?? ""), b.src);
      const file = join(root, "public", b.src);
      assert.ok(existsSync(file), `이미지 파일 ${b.src}`);
      const meta = await sharp(file).metadata();
      assert.equal(meta.width, b.width * 2, `${b.src} 가로 (화면의 2배)`);
      assert.ok(Math.abs((meta.height ?? 0) - b.height * 2) <= 1, `${b.src} 세로`);
    }
    const [saju, s26, duo] = ROTATING_BARS;
    assert.equal(saju.coupang, false);
    assert.match(saju.href, /^https:\/\/sajuday\.kr\/\?utm_source=eloan&utm_medium=site_bottom$/);
    for (const b of [s26, duo]) {
      assert.equal(b.coupang, true, b.id);
      assert.match(b.href, /^https:\/\/link\.coupang\.com\/a\/[A-Za-z0-9]+$/, `${b.id} 파트너스 링크`);
    }
  });

  await test("화면: 레이아웃이 순환 바를 띄우고, 쿠팡 바는 고지 문구 틀·sponsored, 사주데이는 고지 없음", () => {
    assert.match(read("src", "app", "layout.tsx"), /<SiteBottomBar \/>/);
    assert.ok(!read("src", "app", "layout.tsx").includes("CoupangBottomBanner"));
    const bar = read("src", "components", "SiteBottomBar.tsx");
    assert.match(bar, /if \(bar\.coupang\) return <BottomBarShell>\{link\}<\/BottomBarShell>;/);
    assert.match(bar, /rel=\{bar\.coupang \? "sponsored nofollow noopener" : "nofollow noopener"\}/);
    assert.match(bar, /sendBarEvent\(next\.id, "show"\)/);
    assert.match(bar, /onClick=\{\(\) => sendBarEvent\(bar\.id, "click"\)\}/);
    assert.ok(!/className="[^"]*\b(ad|banner)/i.test(bar), "클래스 이름에 ad·banner 없음");
    (globalThis as { React?: typeof React }).React = React; // 컴포넌트 파일이 JSX 를 React 전역으로 씀 (tsx 실행)
    const shell = renderToStaticMarkup(React.createElement(BottomBarShell, null, React.createElement("span", null, "x")));
    assert.ok(shell.includes(COUPANG_DISCLOSURE), "쿠팡 바 아래 고지 문구");
  });

  await test("보내기: 로봇·이 기기 제외 브라우저는 노출·클릭을 보내지 않는다", () => {
    assert.equal(shouldSendBarEvent(CHROME_UA, "unset"), true);
    assert.equal(shouldSendBarEvent(CHROME_UA, "off"), true);
    assert.equal(shouldSendBarEvent(CHROME_UA, "on"), false);
    for (const ua of ["", null, "Googlebot/2.1", "Mozilla/5.0 (compatible; Yeti/1.1)", "HeadlessChrome/120"]) assert.equal(shouldSendBarEvent(ua, "unset"), false, String(ua));
  });

  await test("SQL: 함수 이름·인자·바 id 규칙·로봇 패턴이 화면 코드와 같다, 관리자 제외·관리자만 읽기", () => {
    const sql = read("supabase", "site-bar-stats.sql");
    assert.ok(sql.includes(`v_ua ~* '${BOT_UA_PATTERN}'`), "로봇 패턴이 BOT_UA_PATTERN 과 같음");
    assert.ok(sql.includes(`'${BAR_ID_PATTERN.source}'`), "바 id 규칙이 BAR_ID_PATTERN 과 같음");
    assert.match(sql, /create or replace function public\.site_bar_event\(p_bar text, p_kind text\)/);
    assert.match(sql, /p_kind not in \('show', 'click'\)/);
    assert.match(sql, /if public\.is_admin\(\) then return; end if;/);
    assert.match(sql, /grant execute on function public\.site_bar_event\(text, text\) to anon, authenticated;/);
    assert.match(sql, /for select to authenticated using \(public\.is_admin\(\)\)/);
    assert.match(sql, /revoke insert, update, delete on public\.site_bar_stats from anon, authenticated;/);
    const client = read("src", "lib", "bar-stats-client.ts");
    assert.match(client, /supabase\.rpc\("site_bar_event", \{ p_bar: barId, p_kind: kind \}\)/);
    assert.match(client, /from\("site_bar_stats"\)\.select\("bar_id, stat_day, shows, clicks"\)/);
  });

  await test("관리자 클릭률: 바별 오늘·7일·30일 합계, 목록 순서 유지, 빠진 바는 기록 있을 때만, 노출 0 이면 -", () => {
    const bars = [
      { id: "sajuday", label: "사주데이" },
      { id: "galaxy_s26", label: "갤럭시 S26" },
    ];
    const rows = aggregateBarStats(
      [
        { bar_id: "galaxy_s26", stat_day: "2026-12-05", shows: 200, clicks: 7 },
        { bar_id: "galaxy_s26", stat_day: "2026-12-01", shows: "100", clicks: "3" },
        { bar_id: "galaxy_s26", stat_day: "2026-11-10", shows: 50, clicks: 1 }, // 30일 안 (11-06 부터)
        { bar_id: "galaxy_s26", stat_day: "2026-11-05", shows: 999, clicks: 99 }, // 30일 밖
        { bar_id: "old_bar", stat_day: "2026-12-04", shows: 10, clicks: 1 },
      ],
      bars,
      "2026-12-05",
    );
    assert.deepEqual(rows.map((r) => r.id), ["sajuday", "galaxy_s26", "old_bar"]);
    const s26 = rows[1];
    assert.deepEqual(s26.today, { shows: 200, clicks: 7 });
    assert.deepEqual(s26.week, { shows: 300, clicks: 10 });
    assert.deepEqual(s26.month, { shows: 350, clicks: 11 });
    assert.deepEqual(rows[0].month, { shows: 0, clicks: 0 });
    assert.match(rows[2].label, /지금은 안 씀/);
    assert.equal(clickRateText(s26.today), "3.5%");
    assert.equal(clickRateText(s26.week), "3.3%");
    assert.equal(clickRateText({ shows: 0, clicks: 0 }), "-");
    // 대시보드가 이 표를 보여 준다
    const admin = read("src", "app", "admin", "page.tsx");
    assert.match(admin, /<BarStatsTable rows=\{barStats\} error=\{barStatsError\} \/>/);
    assert.match(admin, /getBarStats\(ROTATING_BARS\)/);
  });

  console.log(`\n하단 순환 바 테스트 ${passed}개 통과`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
