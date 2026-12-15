// 하단 순환 바 회귀 테스트 — 2026-12-05 사장님 결정, 2026-12-07 자리 개편, 2026-12-10 겨울용품 → 유행템(머랭롤·어그)
//  - 쇼핑 글·관리자 화면을 뺀 모든 화면에 자리를 차례대로 돌려 띄우고(배너 여러 개인 자리는 안에서 상품도 순환),
//    노출·클릭을 세서 관리자 화면에 자리 합계·배너별 클릭률
//  실행: npm run test:shop (이 파일만: npx tsx --tsconfig tsconfig.json scripts/shop/site-bar.test.ts)

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { BottomBarShell } from "@/components/CoupangBottomBanner";
import {
  ADMIN_STAT_SLOTS,
  BAR_SLOTS,
  CONTEXT_CARD_STAT_ID,
  CONTEXT_CARD_STAT_SLOT,
  COUPANG_DISCLOSURE,
  COUPANG_TRACKING_CODE,
  INLINE_BANNER_STAT_SLOT,
  INLINE_COUPANG_BANNERS,
  ROTATING_BARS,
  SITE_BOTTOM_BAR_ENABLED,
  showsContextCard,
  showsInlineBanners,
} from "@/lib/ads-config";
import { inlineBannerPlan, middleSectionIndex } from "@/lib/inline-banner-plan";
import { BAR_ID_PATTERN, BAR_TURN_LIMIT, aggregateBarStats, barAtTurn, clickRateText, nextBarTurn, shouldSendBarEvent } from "@/lib/bar-rotation";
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
  await test("순서: 화면을 열 때마다 다음 차례, 처음 온 방문자·깨진 기록은 무작위 시작", () => {
    assert.equal(nextBarTurn("0"), 1);
    assert.equal(nextBarTurn("41"), 42);
    assert.equal(nextBarTurn(String(BAR_TURN_LIMIT - 1)), 0); // 상한에서 0 으로
    // 기록 없음·깨짐 → 무작위 (첫 화면만 보고 나가는 방문자가 많아 첫 배너에 몰리지 않게)
    for (const raw of [null, undefined, "", "x", "-1", "1.5", "123456789"]) {
      assert.equal(nextBarTurn(raw, () => 0), 0, String(raw));
      assert.equal(nextBarTurn(raw, () => 0.5), 360, String(raw));
      assert.equal(nextBarTurn(raw, () => 1), 719, String(raw)); // random 이 1 을 줘도 범위 안
    }
  });

  await test("자리 순환: 자리끼리 같은 횟수, 여러 배너 자리는 그 안에서도 같은 횟수, 무작위 시작도 고르게", () => {
    const sizes = [1, 1, 3]; // 사주데이 · 휴대폰 · 겨울용품 3개
    assert.deepEqual(barAtTurn(0, sizes), [0, 0]);
    assert.deepEqual(barAtTurn(1, sizes), [1, 0]);
    assert.deepEqual(barAtTurn(2, sizes), [2, 0]);
    assert.deepEqual(barAtTurn(5, sizes), [2, 1]);
    assert.deepEqual(barAtTurn(8, sizes), [2, 2]);
    assert.deepEqual(barAtTurn(11, sizes), [2, 0]);
    assert.equal(barAtTurn(0, []), null);
    // 한 브라우저가 연속으로 90번 보면: 자리마다 30번, 겨울용품 3개는 10번씩
    const count = new Map<string, number>();
    let raw: string | null = "0";
    for (let i = 0; i < 90; i++) {
      const t = nextBarTurn(raw);
      raw = String(t);
      const at = barAtTurn(t, sizes)!;
      count.set(at.join(), (count.get(at.join()) ?? 0) + 1);
    }
    assert.deepEqual(Object.fromEntries([...count].sort()), { "0,0": 30, "1,0": 30, "2,0": 10, "2,1": 10, "2,2": 10 });
    // 무작위 시작 범위(0~719) 전체에서도 자리·배너가 고르게 나뉜다
    const first = new Map<string, number>();
    for (let t = 0; t < 720; t++) {
      const k = barAtTurn(t, sizes)!.join();
      first.set(k, (first.get(k) ?? 0) + 1);
    }
    assert.deepEqual(Object.fromEntries([...first].sort()), { "0,0": 240, "1,0": 240, "2,0": 80, "2,1": 80, "2,2": 80 });
    // 지금 자리 구성(사주데이·휴대폰·유행템 2개·책)에서도 무작위 시작이 고르게
    const live = BAR_SLOTS.map((s) => s.bars.length);
    const liveFirst = new Map<string, number>();
    for (let t = 0; t < 720; t++) {
      const k = barAtTurn(t, live)!.join();
      liveFirst.set(k, (liveFirst.get(k) ?? 0) + 1);
    }
    for (const [slot, size] of live.entries()) for (let i = 0; i < size; i++) assert.equal(liveFirst.get(`${slot},${i}`), 720 / live.length / size, `${slot},${i}`);
  });

  await test("배너 목록: 사주데이 · 머랭롤 · 책 · 칸쵸 (각 25%), id·링크·이미지(640×200)·고지 대상이 맞다", async () => {
    assert.deepEqual(
      BAR_SLOTS.map((s) => [s.id, s.bars.map((b) => b.id)]),
      [
        ["slot_saju", ["saju_990"]],
        ["slot_meringue", ["trend_meringue"]],
        ["slot_book", ["book_pipeline"]],
        ["slot_kancho", ["trend_kancho"]],
      ],
    );
    // 사장님 지시 (2026-12-10): 배너마다 똑같은 비율로 나온다 — 한 자리에 배너를 여러 개 넣으면 그 배너들만 덜 나오므로 실패
    const shown = new Map<string, number>();
    const sizes = BAR_SLOTS.map((s) => s.bars.length);
    for (let t = 0; t < 720; t++) {
      const [slot, i] = barAtTurn(t, sizes)!;
      const id = BAR_SLOTS[slot].bars[i].id;
      shown.set(id, (shown.get(id) ?? 0) + 1);
    }
    for (const b of ROTATING_BARS) assert.equal(shown.get(b.id), 720 / ROTATING_BARS.length, `${b.id} 노출 비율이 다른 배너와 같음`);
    const ids = [...BAR_SLOTS.map((s) => s.id), ...ROTATING_BARS.map((b) => b.id)];
    assert.equal(new Set(ids).size, ids.length, "자리·배너 id 중복 없음 (관리자 표 줄 이름이 겹치면 안 됨)");
    // 예전 배너 id 는 다시 쓰지 않는다 (그림·문구가 다른 기록이 섞이지 않게)
    for (const old of ["sajuday", "galaxy_s26", "iphone_duo", "winter_blanket", "winter_hotpack", "winter_footwarmer", "trend_ugg", "s26_violet"]) assert.ok(!ids.includes(old), old);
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
      // 확인 안 된 단정 문구는 쓰지 않는다 (조사 보고서: 표시광고법 — 지역·주문 시각에 따라 사실이 아닐 수 있음)
      assert.ok(!/오늘 주문|와우 할인가|재고|품절|한정/.test(b.alt), `${b.id} 단정·가짜 희소성 문구`);
    }
    const saju = BAR_SLOTS[0].bars[0];
    assert.equal(saju.coupang, false);
    assert.match(saju.href, /^https:\/\/sajuday\.kr\/\?utm_source=eloan&utm_medium=site_bottom$/);
    for (const b of ROTATING_BARS.filter((x) => x !== saju)) {
      assert.equal(b.coupang, true, b.id);
      assert.match(b.href, /^https:\/\/link\.coupang\.com\/a\/[A-Za-z0-9]+$/, `${b.id} 파트너스 링크`);
    }
    assert.equal(new Set(ROTATING_BARS.map((b) => b.href)).size, ROTATING_BARS.length, "배너마다 다른 링크");
    // 책·유행템은 일반배송 (쿠팡 API 확인) — 로켓배송이라고 쓰면 거짓
    for (const id of ["book_pipeline", "trend_meringue", "trend_kancho"]) {
      const b = ROTATING_BARS.find((x) => x.id === id)!;
      assert.ok(!b.alt.includes("로켓"), `${id} 배너에 로켓배송 문구 없음`);
    }
  });

  await test("화면: 하단 순환 바는 꺼져 있고(2026-12-15 사장님 지시), 켜면 쿠팡 바는 고지 문구 틀·sponsored, 사주데이는 고지 없음", () => {
    assert.equal(SITE_BOTTOM_BAR_ENABLED, false, "하단 고정 순환 바는 끔 — 글 안 배너로 대신");
    assert.match(read("src", "app", "layout.tsx"), /\{SITE_BOTTOM_BAR_ENABLED && <SiteBottomBar \/>\}/);
    assert.ok(!read("src", "app", "layout.tsx").includes("CoupangBottomBanner"));
    const bar = read("src", "components", "SiteBottomBar.tsx");
    assert.match(bar, /if \(bar\.coupang\) return <BottomBarShell>\{link\}<\/BottomBarShell>;/);
    assert.match(bar, /rel=\{bar\.coupang \? "sponsored nofollow noopener" : "nofollow noopener"\}/);
    assert.match(bar, /const next = takeNextBar\(BAR_SLOTS\);/);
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

  await test("관리자 클릭률: 한 배너 자리는 한 줄, 여러 배너 자리는 합계 + 배너별, 빠진 배너는 기록 있을 때만, 노출 0 이면 -", () => {
    const slots = [
      { id: "slot_saju", label: "사주데이", bars: [{ id: "saju_990", label: "사주데이 (990원)" }] },
      { id: "slot_winter", label: "겨울용품", bars: [{ id: "winter_blanket", label: "전기요" }, { id: "winter_hotpack", label: "핫팩" }] },
    ];
    const rows = aggregateBarStats(
      [
        { bar_id: "winter_blanket", stat_day: "2026-12-05", shows: 200, clicks: 7 },
        { bar_id: "winter_blanket", stat_day: "2026-12-01", shows: "100", clicks: "3" },
        { bar_id: "winter_hotpack", stat_day: "2026-11-10", shows: 50, clicks: 1 }, // 30일 안 (11-06 부터)
        { bar_id: "winter_hotpack", stat_day: "2026-11-05", shows: 999, clicks: 99 }, // 30일 밖
        { bar_id: "galaxy_s26", stat_day: "2026-12-04", shows: 10, clicks: 1 }, // 예전 배너
      ],
      slots,
      "2026-12-05",
    );
    assert.deepEqual(
      rows.map((r) => [r.id, r.kind, r.sub]),
      [
        ["saju_990", "bar", false],
        ["slot_winter", "slot", false],
        ["winter_blanket", "bar", true],
        ["winter_hotpack", "bar", true],
        ["galaxy_s26", "old", false],
      ],
    );
    const [saju, winter, blanket, hotpack, old] = rows;
    assert.deepEqual(saju.month, { shows: 0, clicks: 0 });
    assert.deepEqual(blanket.today, { shows: 200, clicks: 7 });
    assert.deepEqual(blanket.week, { shows: 300, clicks: 10 });
    assert.deepEqual(hotpack.month, { shows: 50, clicks: 1 });
    assert.deepEqual(winter.today, { shows: 200, clicks: 7 });
    assert.deepEqual(winter.month, { shows: 350, clicks: 11 }, "자리 합계 = 배너 합");
    assert.match(winter.label, /합계/);
    assert.match(old.label, /지금은 안 씀/);
    assert.equal(clickRateText(blanket.today), "3.5%");
    assert.equal(clickRateText(blanket.week), "3.3%");
    assert.equal(clickRateText({ shows: 0, clicks: 0 }), "-");
    // 대시보드가 이 표를 보여 준다 (배너 이름 칸은 휴대폰에서 세로로 깨지지 않게 줄바꿈 금지)
    const admin = read("src", "app", "admin", "page.tsx");
    assert.match(admin, /<BarStatsTable rows=\{barStats\} error=\{barStatsError\} \/>/);
    // 관리자 표: 지금 나가는 자리만 (꺼 둔 하단 바·안 쓰는 배너 숨김 — 2026-12-15 사장님 지시)
    assert.match(admin, /getBarStats\(ADMIN_STAT_SLOTS\)\s*\.then\(\(rows\) => rows\.filter\(\(r\) => r\.kind !== "old"\)\)/);
    assert.match(admin, />배너 클릭률 \(클릭 \/ 노출\)</);
    assert.deepEqual(ADMIN_STAT_SLOTS.map((s) => s.id), [...(SITE_BOTTOM_BAR_ENABLED ? BAR_SLOTS.map((s) => s.id) : []), INLINE_BANNER_STAT_SLOT.id, "slot_ctx_card"]);
    assert.match(admin, /whitespace-nowrap \$\{r\.sub \? "pl-7" : "pl-3"\}/);
  });

  // 2026-12-15: 글 안 쿠팡 다이나믹 배너(300×300) — 시험 글 1편에만, 자리마다 다른 배너
  await test("글 안 배너 설정: 자리 3개가 서로 다른 쿠팡 배너(300×300), 노출 id 는 순환 바와 안 겹침, 시험 글에만", () => {
    const all = Object.values(INLINE_COUPANG_BANNERS);
    assert.deepEqual(Object.keys(INLINE_COUPANG_BANNERS), ["top", "mid", "end"]);
    assert.equal(new Set(all.map((x) => x.banner.id)).size, 3, "자리마다 다른 배너 — 쿠팡 리포트에서 자리별 클릭을 보려고");
    for (const x of all) {
      assert.equal(x.banner.width, 300);
      assert.equal(x.banner.height, 300);
      assert.equal(x.banner.trackingCode, COUPANG_TRACKING_CODE);
      assert.match(x.statId, BAR_ID_PATTERN);
      assert.ok(!ROTATING_BARS.some((b) => b.id === x.statId) && !BAR_SLOTS.some((s) => s.id === x.statId), x.statId);
    }
    assert.deepEqual(INLINE_BANNER_STAT_SLOT.bars.map((b) => b.id), ["inline_top", "inline_mid", "inline_end"]);
    // 2026-12-15 사장님 지시: 쇼핑 글만 빼고 전부
    assert.ok(showsInlineBanners("info"), "생활정보 글 전부");
    assert.ok(showsInlineBanners("blog"), "블로그 글 전부");
    assert.ok(!showsInlineBanners("shop"), "쇼핑 글은 없음 (상품 링크·상품 바가 따로 있음)");
  });

  await test("글 안 배너: 주소모음 화면 4종류에 첫 배너·가운데·끝, 쇼핑 글 화면에는 없음", () => {
    const has = (file: string, pos: string) => file.includes(`<InlineCoupangBanner position="${pos}" />`);
    for (const f of [["picks", "[slug]", "page.tsx"], ["picks", "[slug]", "[hub]", "page.tsx"], ["picks", "checklist", "[slug]", "page.tsx"], ["picks", "vs", "[slug]", "page.tsx"]]) {
      const src = read("src", "app", ...f);
      for (const pos of ["top", "mid", "end"]) assert.ok(has(src, pos), `${f.join("/")} 에 ${pos} 배너`);
    }
    // 분류 화면 가운데 배너: 묶음 목록의 가운데 묶음 앞 (2개 미만이면 없음)
    assert.equal(middleSectionIndex(0), null);
    assert.equal(middleSectionIndex(1), null);
    assert.equal(middleSectionIndex(2), 1);
    assert.equal(middleSectionIndex(5), 2);
    assert.ok(!/InlineCoupangBanner/.test(read("src", "app", "shop", "[slug]", "page.tsx")), "쇼핑 글 화면");
  });

  await test("글 안 배너 자리: 첫 문단 아래 · 가운데 소제목 앞 · 끝, 서로 3블록 이상 떨어짐, 짧은 글은 끝만", () => {
    const P = (text = "문단") => ({ type: "paragraph", text });
    const H = { type: "heading", text: "소제목" };
    const I = { type: "image" };
    // 생활정보 글 모양: 사진 · 문단 · 문단 · 소제목 · 문단 x2 · 소제목 · 문단 x2 · 소제목 · 문단 x2 · 소제목 · 문단
    const blocks = [I, P(), P(), H, P(), P(), H, P(), P(), H, P(), P(), H, P()];
    const plan = inlineBannerPlan(blocks);
    assert.deepEqual([...plan.entries()].sort((a, b) => a[0] - b[0]), [[1, "top"], [8, "mid"], [13, "end"]]);
    assert.equal(blocks[9].type, "heading", "가운데 배너는 글 가운데(7)에 가장 가까운 소제목 바로 앞");
    // 빈 문단은 첫 문단이 아니다
    assert.equal(inlineBannerPlan([P(" "), P(), P(), P(), P(), P(), P(), P()]).get(1), "top");
    // 소제목이 없으면 가운데 문단 아래
    assert.equal([...inlineBannerPlan(Array.from({ length: 10 }, () => P())).entries()].find(([, v]) => v === "mid")?.[0], 5);
    // 짧은 글: 끝만 (배너끼리 붙지 않게)
    assert.deepEqual([...inlineBannerPlan([P(), P(), P()]).entries()], [[2, "end"]]);
    assert.deepEqual([...inlineBannerPlan([]).entries()], []);
    // 어떤 길이든 자리 사이가 3블록 이상
    for (let n = 1; n <= 40; n++) {
      const b = Array.from({ length: n }, (_, i) => (i % 3 === 2 ? H : P()));
      const idx = [...inlineBannerPlan(b).keys()].sort((x, y) => x - y);
      for (let k = 1; k < idx.length; k++) assert.ok(idx[k] - idx[k - 1] >= 3, `${n}블록: ${idx}`);
      assert.equal(inlineBannerPlan(b).get(n - 1), "end");
    }
  });

  await test("글 안 배너 화면: 자리를 미리 잡고 고지 문구 없음, 화면 가까이 와서 불러옴, 글 화면이 섹션 규칙으로 켬", () => {
    const comp = read("src", "components", "InlineCoupangBanner.tsx");
    // 고지 문구 없음 (2026-12-15 사장님 결정): 배너 아래에도, 이 배너 때문에 글 머리에도 붙이지 않는다
    assert.ok(!/COUPANG_DISCLOSURE/.test(comp), "배너 아래 고지 문구 없음");
    assert.match(read("src", "components", "ShopManualArticle.tsx"), /disclosure=\{sponsored\}/, "글 머리 고지는 원래 규칙(쿠팡 링크 있는 글)만");
    assert.match(comp, /style=\{\{ width: banner\.width, height: banner\.height \}\}/, "300×300 자리 미리 잡기 (글 밀림 방지)");
    assert.match(comp, /rootMargin: "400px 0px"/);
    assert.match(comp, /sendShow\(statId\)/);
    // 글 본문은 순수 화면 부품 — 배너 부품이 DB 연결을 바로 import 하면 안 된다 (2026-12-15: 테스트가 Supabase 환경 변수 없이 깨짐)
    assert.ok(!/^import .*bar-stats-client/m.test(comp), "bar-stats-client 는 동적 import 로");
    assert.ok(!/className="[^"]*\b(ad|ads|banner)\b/i.test(comp), "광고 차단 필터에 걸리는 클래스 이름");
    const page = read("src", "components", "SectionPostPage.tsx");
    assert.match(page, /<ShopManualArticle post=\{post\} inlineBanners=\{showsInlineBanners\(section\)\} /);
    // 쇼핑 글 화면은 글 안 배너를 켜지 않는다 (상품 바가 따로 있음)
    assert.ok(!/inlineBanners/.test(read("src", "app", "shop", "[slug]", "page.tsx")));
  });

  // 2026-12-15 사장님 지시: 생활정보 글 전부의 첫 문단 아래 배너 → 글 맞춤 상품 카드 (표 post_product_cards — 고르는 일은 scripts/shop/post-cards.ts)
  await test("글 맞춤 상품 카드: 생활정보 글만 표에서 읽어 첫 문단 아래 배너 대신, 공통 집계 id·우리 링크·고지 문구", async () => {
    assert.equal(COUPANG_TRACKING_CODE, "AF0866991");
    // 생활정보만 (블로그·쇼핑은 그대로)
    assert.ok(showsContextCard("info"));
    assert.ok(!showsContextCard("blog"), "블로그는 카드 없음");
    assert.ok(!showsContextCard("shop"), "쇼핑은 카드 없음");
    // 집계: 카드 전부 공통 id 하나 — 다른 배너 id 와 안 겹침
    assert.equal(CONTEXT_CARD_STAT_ID, "inline_top_card");
    assert.match(CONTEXT_CARD_STAT_ID, BAR_ID_PATTERN);
    assert.deepEqual(CONTEXT_CARD_STAT_SLOT.bars, [{ id: "inline_top_card", label: "첫 문단 아래 상품 카드" }]);
    const usedIds = [...ROTATING_BARS.map((b) => b.id), ...Object.values(INLINE_COUPANG_BANNERS).map((b) => b.statId), ...BAR_SLOTS.map((s) => s.id)];
    assert.ok(!usedIds.includes(CONTEXT_CARD_STAT_ID));
    assert.ok(ADMIN_STAT_SLOTS.includes(CONTEXT_CARD_STAT_SLOT), "관리자 표에 카드 줄");
    // 손으로 적은 맵은 없애고 표로 옮겼다
    const ads = read("src", "lib", "ads-config.ts");
    assert.ok(!/CONTEXT_PRODUCT_CARDS|contextCardFor/.test(ads), "ads-config 의 손으로 적은 카드 맵");
    assert.equal((ads.match(/AF0866991/g) ?? []).length, 1, "추적 코드는 상수 하나로만");
    // 시험 카드 사진 (표 시드 줄이 쓰는 파일)
    const meta = await sharp(join(root, "public", "img", "card-mouse-pad.webp")).metadata();
    assert.equal(meta.width, meta.height, "정사각형");
    assert.ok((meta.width ?? 0) >= 600, "화면 300 의 2배 이상");
    // 화면: 글 화면이 카드 섹션일 때만 표에서 읽어 넘기고, 첫 문단 아래 자리만 카드로 (가운데·끝은 배너 그대로)
    const page = read("src", "components", "SectionPostPage.tsx");
    assert.match(page, /const topCard = showsContextCard\(section\) \? await loadPostCard\(post\.slug, section\) : null;/);
    assert.match(page, /topCard=\{topCard\}/);
    const art = read("src", "components", "ShopManualArticle.tsx");
    assert.match(art, /if \(pos === "top" && topCard\) return \[node, <ContextProductCard /);
    assert.ok(!/topCard/.test(read("src", "app", "shop", "[slug]", "page.tsx")), "쇼핑 글 화면은 카드 없음");
    // 표 읽기: 글 조회와 같은 anon 클라이언트, 카드 줄만, 오류면 null(배너)
    const server = read("src", "lib", "post-cards-server.ts");
    assert.match(server, /createServerClient\(\)/);
    assert.match(server, /\.eq\("status", "card"\)/);
    assert.match(server, /if \(error \|\| !data\) return null;/);
    assert.match(server, /catch \{\s*return null;/);
    // 컴포넌트: 공통 집계 id 로 노출·클릭, 고지 문구, sponsored
    const comp = read("src", "components", "ContextProductCard.tsx");
    assert.match(comp, /sendBarEvent\(CONTEXT_CARD_STAT_ID, kind\)/);
    assert.match(comp, /send\("show"\)/);
    assert.match(comp, /onClick=\{\(\) => send\("click"\)\}/);
    assert.ok(!/card\.id/.test(comp), "카드마다 다른 집계 id 를 쓰지 않는다");
    assert.match(comp, /\{COUPANG_DISCLOSURE\}/, "상품 추천 카드는 고지 문구");
    assert.match(comp, /rel="sponsored nofollow noopener"/);
    assert.ok(!/^import .*bar-stats-client/m.test(comp), "bar-stats-client 는 동적 import 로");
    assert.ok(!/className="[^"]*\b(ad|ads|banner)\b/i.test(comp), "광고 차단 필터에 걸리는 클래스 이름");
    assert.ok(!/price|가격/i.test(comp.replace(/^\/\/.*$/gm, "")), "가격은 카드에 적지 않는다");
  });

  console.log(`\n하단 순환 바 테스트 ${passed}개 통과`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
