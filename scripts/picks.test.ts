// 주소모음(src/lib/picks.ts) 회귀 테스트 — 외부 호출 없음. 실행: npm run test:shop
//  - 분류 제목의 개수: 손으로 적은 숫자가 실제 항목 수와 어긋나던 문제 → "{N}" 자동 채우기
//  - 서비스 종료 표시: 지우지 않고 안내, 다른 항목의 대안·추천에서 빠지는지
//  - 직접 지정한 로고: icon.horse 글자 타일 대신 공식 로고가 먼저 쓰이는지, 파일이 실제로 있는지
//  - 상세 페이지 주소(hubSlug)가 겹치지 않는지
//  - 운영 점검 '로고받기' 의 아이콘 주소 추출 (scripts/ops/icon-links.py)

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  COUNT_TOKEN,
  PICK_CATEGORIES,
  displayOrder,
  fillPickCount,
  hubMeta,
  listHubs,
  pickPageType,
  livePickCount,
  totalPickCount,
  type PickCategory,
  type PickItem,
} from "@/lib/picks";
import { logoCandidates } from "@/components/SiteLogo";
import { pickVisit } from "@/components/PickEnded";

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

const allItems = (): PickItem[] => PICK_CATEGORIES.flatMap((c) => c.groups.flatMap((g) => g.items));
const item = (over: Partial<PickItem>): PickItem => ({
  name: "테스트",
  url: "https://example.com",
  blurb: "",
  details: "",
  useCases: [],
  pricing: "free",
  ...over,
});

console.log("분류 제목 개수");

test("모든 분류 제목·메타 제목·한 줄 소개에 남은 자리표시가 없다", () => {
  for (const c of PICK_CATEGORIES) {
    for (const t of [c.title, c.metaTitle, c.oneLiner, c.description, ...c.longIntro]) {
      assert.ok(!t.includes(COUNT_TOKEN), `${c.slug}: ${t}`);
    }
  }
});

test("제목의 개수가 실제 운영 중인 항목 수와 같다", () => {
  for (const c of PICK_CATEGORIES) {
    const n = livePickCount(c);
    const m = c.title.match(/(\d+)\s*(선|곳|가지)/);
    assert.ok(m, `${c.slug} 제목에 개수가 없음: ${c.title}`);
    assert.equal(Number(m[1]), n, `${c.slug}: 제목 ${m[1]} ≠ 실제 ${n}`);
  }
});

test("fillPickCount 는 종료 항목을 빼고 센다", () => {
  const raw: PickCategory = {
    ...PICK_CATEGORIES[0],
    title: `테스트 ${COUNT_TOKEN}선`,
    groups: [{ title: "g", items: [item({ name: "a" }), item({ name: "b", ended: { date: "2026-01-01", note: "끝" } })] }],
  };
  assert.equal(fillPickCount(raw).title, "테스트 1선");
});

test("전체 개수(totalPickCount)는 분류별 운영 항목 수의 합", () => {
  assert.equal(totalPickCount(), PICK_CATEGORIES.reduce((s, c) => s + livePickCount(c), 0));
});

console.log("서비스 종료 표시");

const endedItems = () => allItems().filter((it) => it.ended);

test("Sora 는 지우지 않고 서비스 종료로 표시한다", () => {
  const sora = allItems().find((it) => it.hubSlug === "sora");
  assert.ok(sora, "Sora 항목이 사라짐");
  assert.equal(sora.ended?.date, "2026-04-26");
  assert.ok(sora.ended?.infoUrl?.startsWith("https://help.openai.com/"));
});

test("종료 항목은 날짜 형식·안내문이 있다", () => {
  for (const it of endedItems()) {
    assert.match(it.ended!.date, /^\d{4}-\d{2}-\d{2}$/, it.name);
    assert.ok(it.ended!.note.length >= 10, it.name);
  }
});

test("종료된 서비스를 다른 항목의 '대안'으로 추천하지 않는다", () => {
  // "Sora (OpenAI)" 와 "Sora" 처럼 괄호 앞 이름도 같은 것으로 본다
  const base = (n: string) => n.replace(/\s*\(.*\)\s*$/, "").trim();
  const ended = new Set(endedItems().flatMap((it) => [it.name, base(it.name)]));
  for (const it of allItems()) {
    for (const alt of it.alternatives ?? []) {
      assert.ok(!ended.has(alt) && !ended.has(base(alt)), `${it.name} 의 대안에 종료 서비스 ${alt}`);
    }
  }
});

test("목록에서는 종료 항목이 그룹 맨 뒤로 간다", () => {
  const a = item({ name: "a" });
  const b = item({ name: "b", ended: { date: "2026-01-01", note: "종료되었습니다 안내" } });
  const c = item({ name: "c" });
  assert.deepEqual(displayOrder([a, b, c]).map((x) => x.name), ["a", "c", "b"]);
});

test("종료 항목의 바로가기 버튼은 공식 종료 안내로 보낸다", () => {
  const live = item({ url: "https://a.com" });
  assert.deepEqual(pickVisit(live), { href: "https://a.com", label: "바로가기" });
  const ended = item({ url: "https://a.com", ended: { date: "2026-01-01", note: "x", infoUrl: "https://a.com/end" } });
  assert.deepEqual(pickVisit(ended), { href: "https://a.com/end", label: "종료 안내" });
  const noInfo = item({ url: "https://a.com", ended: { date: "2026-01-01", note: "x" } });
  assert.equal(pickVisit(noInfo).href, "https://a.com");
});

test("종료 항목 상세 페이지 제목은 '사용법·가격 가이드' 가 아니라 종료 안내다", () => {
  const sora = allItems().find((it) => it.hubSlug === "sora")!;
  const m = hubMeta(sora);
  assert.match(m.title, /서비스 종료 안내/);
  assert.doesNotMatch(m.title, /사용법|가격|완벽 가이드/);
  assert.match(m.description, /2026-04-26/);
  // 운영 중인 상세 항목은 기존 제목 그대로
  assert.match(hubMeta(allItems().find((it) => it.hubSlug === "genspark")!).title, /사용법·가격/);
});

console.log("상세 페이지 제목 틀");

test("공공 신청형은 '신청 방법·대상·문의처', 조회형은 '이용 방법·조회 안내' 제목을 쓴다", () => {
  const by = (slug: string) => listHubs().find((e) => e.hubSlug === slug)!;
  for (const slug of ["k-pass", "helplaw24", "silson24", "digital-baeumteo"]) {
    const e = by(slug);
    assert.match(hubMeta(e.item, e.categorySlug).title, /신청 방법·대상·문의처/, slug);
  }
  for (const slug of ["kosis", "dart", "nextrade", "visitkorea"]) {
    const e = by(slug);
    assert.match(hubMeta(e.item, e.categorySlug).title, /이용 방법·조회 안내/, slug);
  }
  const g = by("genspark");
  assert.match(hubMeta(g.item, g.categorySlug).title, /사용법·가격·한국 결제/);
});

test("정부지원금·법률·공공데이터 분류에는 '가격·한국 결제' 제목이 하나도 없다", () => {
  for (const e of listHubs()) {
    if (!["money", "law", "data"].includes(e.categorySlug)) continue;
    assert.doesNotMatch(hubMeta(e.item, e.categorySlug).title, /한국 결제|가격/, `${e.categorySlug}/${e.hubSlug}`);
  }
});

test("항목의 pageType 은 분류 기본값보다 우선한다", () => {
  const law = listHubs().find((e) => e.hubSlug === "klac")!;
  assert.equal(pickPageType(law.item, "law"), "apply"); // 법률 분류 기본은 lookup
  assert.equal(pickPageType(item({}), "ai"), "tool");
});

console.log("NotebookLM 이름 변경");

test("NotebookLM 은 Gemini Notebook 으로 이름·주소가 바뀌고 예전 상세 주소는 유지한다", () => {
  const nb = allItems().find((it) => it.hubSlug === "notebooklm");
  assert.ok(nb);
  assert.ok(nb.name.startsWith("Gemini Notebook"), nb.name);
  assert.equal(nb.url, "https://notebook.google.com");
  assert.notEqual(nb.pricing, "free", "무료 사용량 한도가 있어 '전부 무료'가 아니다");
});

console.log("로고");

test("직접 지정한 로고를 가장 먼저 시도하고, 실패하면 자동 아이콘으로 넘어간다", () => {
  assert.deepEqual(logoCandidates("a.com", "/img/picks/a.png"), [
    "/img/picks/a.png",
    "https://icon.horse/icon/a.com",
    "https://www.google.com/s2/favicons?domain=a.com&sz=128",
  ]);
  assert.equal(logoCandidates("a.com")[0], "https://icon.horse/icon/a.com");
  assert.deepEqual(logoCandidates(""), []);
});

test("사이트 안 로고 파일(/img/...)은 실제로 public 에 있다", () => {
  for (const it of allItems()) {
    if (!it.logoUrl) continue;
    if (it.logoUrl.startsWith("/")) {
      assert.ok(existsSync(join(process.cwd(), "public", it.logoUrl)), `${it.name}: ${it.logoUrl} 없음`);
    } else {
      assert.ok(it.logoUrl.startsWith("https://"), `${it.name}: 로고 주소는 https 또는 /img 경로`);
    }
  }
});

test("법률구조 플랫폼은 공식 로고를 직접 지정한다 (글자 타일 'H' 방지)", () => {
  const h = allItems().find((it) => it.hubSlug === "helplaw24");
  assert.equal(h?.logoUrl, "/img/picks/helplaw24.png");
});

test("로고받기: HTML 에서 apple-touch-icon → 큰 icon → og:image → 표준 경로 순으로 절대 주소를 뽑는다", () => {
  const html =
    '<link rel="icon" sizes="32x32" href="/a32.png"><link rel="icon" sizes="192x192" href="/a192.png">' +
    '<meta property="og:image" content="https://cdn.x/og.jpg"><link rel="apple-touch-icon" href="t.png">';
  const out = execFileSync("python3", ["-I", "scripts/ops/icon-links.py", "https://ex.kr/sub/"], { input: html }).toString().trim().split("\n");
  assert.deepEqual(out, [
    "https://ex.kr/sub/t.png",
    "https://ex.kr/a192.png",
    "https://ex.kr/a32.png",
    "https://cdn.x/og.jpg",
    "https://ex.kr/apple-touch-icon.png",
    "https://ex.kr/favicon.ico",
  ]);
});

test("로고받기 단계는 운영 점검에 있고, 받은 파일을 artifact 로 올리며 HTML 본문은 로그에 찍지 않는다", () => {
  const wf = readFileSync(".github/workflows/ops-check.yml", "utf8");
  assert.match(wf, /contains\(github\.event\.head_commit\.message, '로고받기'\)/);
  assert.match(wf, /actions\/upload-artifact@v4[\s\S]*name: picks-logos/);
  assert.match(wf, /rm -f "logo-out\/\$name\.html"/);
  const list = readFileSync(".github/logo-fetch-list", "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#"));
  for (const l of list) assert.match(l, /^[a-z0-9-]+ https:\/\/\S+$/, l);
});

console.log("상세 페이지 주소");

test("hubSlug 는 전체에서 겹치지 않는다", () => {
  const seen = new Map<string, string>();
  for (const it of allItems()) {
    if (!it.hubSlug) continue;
    assert.ok(!seen.has(it.hubSlug), `${it.hubSlug}: ${seen.get(it.hubSlug)} / ${it.name}`);
    seen.set(it.hubSlug, it.name);
  }
});

console.log(`\n주소모음 테스트 ${passed}개 통과`);
