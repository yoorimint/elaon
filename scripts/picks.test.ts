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
  hubUpdatedAt,
  categoryUpdatedAt,
  latestDate,
  PICKS_TEMPLATE_UPDATED,
  HUB_FAQ,
  listHubs,
  pickPageType,
  displayName,
  demandIntents,
  demandKey,
  DEMAND_LEAD_MIN,
  livePickCount,
  totalPickCount,
  type PickCategory,
  type PickItem,
} from "@/lib/picks";
import { logoCandidates } from "@/components/SiteLogo";
import { pickVisit } from "@/components/PickEnded";
import { changedPaths, pickPageFingerprints, PREV_FILES } from "./ops/picks-indexnow";
import { demandOf } from "./ops/build-search-demand";
import { SEARCH_DEMAND } from "@/lib/picks-search-demand";
import { COMPARISONS } from "@/lib/comparisons";
import { CHECKLISTS } from "@/lib/checklists";
import { comparisonLengthIssues, pickLengthIssues } from "./content-length";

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
  // 운영 중인 상세 항목은 일반 제목 틀
  assert.match(hubMeta(allItems().find((it) => it.hubSlug === "genspark")!).title, /요금제·사용법/);
});

console.log("상세 페이지 제목 틀");

test("공공 신청형은 '신청 방법·대상·문의처', 조회형은 '이용 방법·조회 안내' 제목을 쓴다", () => {
  // k-pass 처럼 검색량이 많은 페이지는 검색량 제목을 쓴다 (아래 "검색량 제목" 테스트)
  const by = (slug: string) => listHubs().find((e) => e.hubSlug === slug)!;
  for (const slug of ["helplaw24", "silson24", "digital-baeumteo"]) {
    const e = by(slug);
    assert.match(hubMeta(e.item, e.categorySlug).title, /신청 방법·대상·문의처/, slug);
  }
  for (const slug of ["kosis", "dart", "nextrade", "visitkorea"]) {
    const e = by(slug);
    assert.match(hubMeta(e.item, e.categorySlug).title, /이용 방법·조회 안내/, slug);
  }
  const g = by("genspark");
  assert.match(hubMeta(g.item, g.categorySlug).title, /요금제·사용법·한국 결제/);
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

test("국내 거래소는 '무료 사용법'이 아니라 수수료·입금·주의사항 제목을 쓴다", () => {
  const ex = item({ name: "X거래소", pricing: "free", pricingNote: "원화마켓 수수료 0.05%", pageType: "exchange" });
  assert.match(hubMeta(ex).title, /^X거래소 수수료·입금 방법·주의사항 — \d{4}$/);
  assert.match(hubMeta(ex).description, /^X거래소 수수료: 원화마켓 수수료 0\.05%\./);
  const domestic = PICK_CATEGORIES.find((c) => c.slug === "coin")!.groups.find((g) => g.title.includes("거래소 (국내)"))!;
  for (const it of domestic.items) {
    assert.equal(pickPageType(it, "coin"), "exchange", it.name);
    assert.doesNotMatch(hubMeta(it, "coin").title, /무료/, it.name);
  }
});

test("민간 서비스(로톡)는 공공 사이트 제목('공식 사이트')을 쓰지 않는다", () => {
  const lawtalk = listHubs().find((e) => e.hubSlug === "lawtalk")!;
  assert.doesNotMatch(hubMeta(lawtalk.item, "law").title, /공식 사이트|조회 안내/);
});

test("대안이 없는 공공 페이지 설명에 빈 괄호 '()'가 나오지 않는다", () => {
  const d = hubMeta(item({ name: "P", alternatives: [], pageType: "lookup" })).description;
  assert.doesNotMatch(d, /\(\)/);
  assert.match(d, /자주 묻는 질문까지 정리\.$/);
  for (const e of listHubs()) assert.doesNotMatch(hubMeta(e.item, e.categorySlug).description, /\(\)/, e.hubSlug);
});

test("국내 서비스 가격 제목은 '한국 결제'가 아니라 '결제'로 끝난다", () => {
  assert.match(hubMeta(item({ name: "K", pricing: "freemium", domestic: true })).title, /요금제·사용법·결제$/);
  assert.match(hubMeta(item({ name: "K", pricing: "paid", domestic: true })).title, /플랜 비교·사용법·결제$/);
  assert.match(hubMeta(item({ name: "F", pricing: "paid" })).title, /사용법·한국 결제$/);
  // .kr 주소는 국내 서비스 — 표시를 빠뜨리면 "한국 결제"가 다시 붙는다
  for (const e of listHubs()) {
    if (new URL(e.item.url).hostname.endsWith(".kr")) assert.doesNotMatch(hubMeta(e.item, e.categorySlug).title, /한국 결제/, e.hubSlug);
  }
});

test("영어 이름 서비스는 검색 제목·설명에 한글 이름을 앞에 같이 쓴다 (예: 클로드 (Claude))", () => {
  const ko = item({ name: "Claude", koName: "클로드", pricing: "freemium" });
  assert.match(hubMeta(ko).title, /^클로드 \(Claude\) 무료로 어디까지\?/);
  assert.match(hubMeta(ko).description, /^클로드 \(Claude\) 가격:/);
  for (const e of listHubs()) {
    const { koName, name } = e.item;
    if (!koName) continue;
    assert.match(koName, /[가-힣]/, `${name}: koName 은 한글`);
    assert.doesNotMatch(name, /[가-힣]/, `${name}: 이름에 이미 한글이 있으면 koName 불필요`);
    assert.doesNotMatch(name, /\(/, `${name}: 이름에 괄호가 있으면 "소라 (Sora (OpenAI))"처럼 겹친다`);
    // seoTitle 로 직접 쓴 제목도 한글 이름을 빠뜨리지 않는다
    assert.ok(hubMeta(e.item, e.categorySlug).title.includes(koName), `${name}: 제목에 ${koName} 없음`);
  }
});

test("비교 글 검색 제목에도 연결된 주소모음 항목의 한글 이름을 쓴다 (예: 챗GPT vs 클로드)", () => {
  const hubs = new Map(listHubs().map((e) => [`${e.categorySlug}/${e.hubSlug}`, e.item]));
  for (const c of COMPARISONS) {
    for (const side of [c.a, c.b]) {
      const ko = side.pickRef && hubs.get(`${side.pickRef.category}/${side.pickRef.hub}`)?.koName;
      if (ko) assert.ok(c.metaTitle.includes(ko), `${c.slug}: 검색 제목에 ${ko} 없음`);
      if (ko) assert.ok(c.title.includes(ko), `${c.slug}: 페이지 큰 제목에 ${ko} 없음`);
    }
  }
});

test("한글 이름이 있는 상세 페이지는 큰 제목·첫 문단에도 한글 이름이 보인다 (검색어와 화면 일치)", () => {
  assert.equal(displayName(item({ name: "Claude", koName: "클로드" })), "Claude (클로드)");
  for (const e of listHubs()) {
    const { koName, detailContent, details, name } = e.item;
    if (!koName) continue;
    const first = detailContent?.longIntro[0] ?? details;
    // "퍼플렉시티 코멧"처럼 여러 단어면 그중 하나("코멧")만 있어도 된다
    assert.ok(koName.split(" ").some((w) => first.includes(w)), `${name}: 첫 문단에 ${koName} 없음`);
  }
});

console.log("검색 제목·설명 (SEO)");

test("일반 서비스 제목은 가격에 따라 검색자의 질문으로 시작한다", () => {
  assert.match(hubMeta(item({ name: "A", pricing: "free", korean: true })).title, /^A 어떻게 쓰나요\? 무료 사용법·한국어 지원/);
  assert.match(hubMeta(item({ name: "A", pricing: "freemium" })).title, /^A 무료로 어디까지\? 요금제/);
  assert.match(hubMeta(item({ name: "A", pricing: "paid" })).title, /^A 요금은 얼마\? 플랜 비교/);
  // 한국어 지원이 확인 안 된 무료 서비스는 제목에서 한국어 지원을 약속하지 않는다
  assert.doesNotMatch(hubMeta(item({ name: "A", pricing: "free" })).title, /한국어/);
});

test("seoTitle 을 지정하면 자동 제목 대신 그대로 쓴다", () => {
  assert.equal(hubMeta(item({ name: "A", seoTitle: "직접 쓴 제목" })).title, "직접 쓴 제목");
  assert.equal(hubMeta(item({ name: "A", seoTitle: "직접 쓴 제목" }), "money").title, "직접 쓴 제목");
});

test("설명 첫머리는 가격 답이고, 개수는 실제 내용 개수다 (고정 숫자 '12개' 금지)", () => {
  const faq = Array.from({ length: 7 }, (_, i) => ({ q: `q${i}`, a: "a" }));
  const steps = [1, 2, 3].map((n) => ({ step: n, title: "t", body: "b" }));
  const d = hubMeta(
    item({
      name: "A",
      pricing: "freemium",
      pricingNote: "무료 / Pro $10/월",
      korean: true,
      detailContent: { longIntro: [], features: [], faq, startingGuide: steps },
    }),
  ).description;
  assert.match(d, /^A 가격: 무료 \/ Pro \$10\/월 · 한국어 지원\./);
  assert.match(d, /자주 묻는 질문 7개/);
  assert.match(d, /시작하기 3단계/);
  // 실제 페이지 전부: 설명에 적힌 질문 수 = 실제 FAQ 수
  for (const e of listHubs()) {
    const m = hubMeta(e.item, e.categorySlug).description.match(/자주 묻는 질문 (\d+)개/);
    if (m) assert.equal(Number(m[1]), e.item.detailContent?.faq?.length, `${e.categorySlug}/${e.hubSlug}`);
  }
});

test("상세 페이지 검색 제목은 전부 서로 다르다", () => {
  const titles = listHubs().map((e) => hubMeta(e.item, e.categorySlug).title);
  assert.equal(new Set(titles).size, titles.length);
});

test("주소모음 첫 화면 설명에 손으로 적은 개수가 없다", () => {
  const src = readFileSync("src/app/picks/page.tsx", "utf8");
  assert.doesNotMatch(src, /AI 도구 \d+개/);
  assert.match(src, /picksHomeDescription/);
});

console.log("수정일 (사이트맵 lastmod)");

test("상세 페이지 수정일 = 항목 수정일과 페이지 틀 수정일 중 늦은 날", () => {
  assert.equal(hubUpdatedAt(item({})), PICKS_TEMPLATE_UPDATED);
  assert.equal(hubUpdatedAt(item({ updatedAt: "2099-01-02" })), "2099-01-02");
  assert.equal(latestDate("2026-01-01", undefined, "2026-03-01", "2025-12-31"), "2026-03-01");
});

test("분류 수정일은 그 안 항목을 고친 날도 반영한다", () => {
  const c = PICK_CATEGORIES[0];
  const edited: PickCategory = { ...c, groups: [{ title: "g", items: [item({ updatedAt: "2099-05-05" })] }] };
  assert.equal(categoryUpdatedAt(edited), "2099-05-05");
  assert.equal(categoryUpdatedAt({ ...c, groups: [] }), c.updatedAt);
});

test("사이트맵의 주소모음 주소는 접속 시각(now)이 아니라 실제 수정일을 쓴다", () => {
  const src = readFileSync("src/app/sitemap.ts", "utf8");
  const picksLines = src.split("\n").filter((l) => l.includes("/picks"));
  assert.ok(picksLines.length >= 4);
  for (const l of picksLines) assert.doesNotMatch(l, /lastModified: now/, l.trim());
  assert.match(src, /hubUpdatedAt\(e\.item\)/);
  assert.match(src, /categoryUpdatedAt\(c\)/);
  // 날짜 형식이 잘못되면 new Date() 가 Invalid Date 가 된다
  for (const e of listHubs()) assert.match(hubUpdatedAt(e.item), /^\d{4}-\d{2}-\d{2}$/, e.hubSlug);
  for (const c of PICK_CATEGORIES) assert.match(categoryUpdatedAt(c), /^\d{4}-\d{2}-\d{2}$/, c.slug);
});

console.log("IndexNow 알림 (배포 직후)");

test("바뀐 주소만 고른다: 새 주소·내용 바뀐 주소 O, 그대로인 주소·없어진 주소 X", () => {
  const prev = new Map([["/a", "1"], ["/b", "2"], ["/gone", "3"]]);
  const curr = new Map([["/a", "1"], ["/b", "2-new"], ["/new", "4"]]);
  assert.deepEqual(changedPaths(prev, curr), ["/b", "/new"]);
});

test("지문: 항목 하나를 고치면 그 상세·분류 페이지만 바뀐 것으로 잡힌다", () => {
  const src = { picks: { PICK_CATEGORIES, listHubs, hubMeta, HUB_FAQ }, comparisons: [], checklists: [] };
  const before = pickPageFingerprints(src as never);
  assert.deepEqual(changedPaths(before, pickPageFingerprints(src as never)), [], "같은 데이터면 0개");
  // 첫 상세 항목의 한 줄 소개(blurb)만 고친 데이터
  const target = listHubs()[0];
  const edit = (it: PickItem) => (it === target.item ? { ...it, blurb: it.blurb + "!" } : it);
  const editedHubs = () => listHubs().map((e) => ({ ...e, item: edit(e.item) }));
  const cats = PICK_CATEGORIES.map((c) => ({ ...c, groups: c.groups.map((g) => ({ ...g, items: g.items.map(edit) })) }));
  const after = pickPageFingerprints({ picks: { PICK_CATEGORIES: cats, listHubs: editedHubs, hubMeta, HUB_FAQ }, comparisons: [], checklists: [] } as never);
  assert.deepEqual(changedPaths(before, after).sort(), [`/picks/${target.categorySlug}`, `/picks/${target.categorySlug}/${target.hubSlug}`].sort());
});

test("배포 워크플로가 재시작 뒤에 IndexNow 알림을 보내고, 직전 커밋을 받아 둔다", () => {
  const wf = readFileSync(".github/workflows/deploy.yml", "utf8");
  assert.match(wf, /fetch-depth: 2/);
  assert.ok(wf.indexOf("scripts/ops/picks-indexnow.ts") > wf.indexOf("name: Restart"));
  assert.match(wf, /IndexNow 알림 \(주소모음\)\n\s+continue-on-error: true/);
});

console.log("비교 글 (/picks/vs)");

test("비교 글이 가리키는 주소모음·체크리스트 페이지가 실제로 있다 (깨진 링크 방지)", () => {
  const hubs = new Set(listHubs().map((e) => `${e.categorySlug}/${e.hubSlug}`));
  const checklists = new Set(CHECKLISTS.map((c) => c.slug));
  for (const c of COMPARISONS) {
    for (const side of [c.a, c.b]) {
      if (side.pickRef) assert.ok(hubs.has(`${side.pickRef.category}/${side.pickRef.hub}`), `${c.slug}: ${side.name}`);
    }
    for (const r of c.relatedPicks ?? []) assert.ok(hubs.has(`${r.category}/${r.hub}`), `${c.slug}: ${r.label}`);
    for (const r of c.relatedChecklists ?? []) assert.ok(checklists.has(r.slug), `${c.slug}: ${r.label}`);
  }
});

test("비교 글 주소는 겹치지 않고, 날짜는 YYYY-MM-DD 다", () => {
  const slugs = COMPARISONS.map((c) => c.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const c of COMPARISONS) assert.match(c.updatedAt, /^\d{4}-\d{2}-\d{2}$/, c.slug);
});

test("2026-12 이후 새 비교 글은 점수마다 근거(note)가 있다 (근거 없는 점수 금지)", () => {
  for (const c of COMPARISONS.filter((x) => x.publishedAt >= "2026-12-16")) {
    for (const s of c.scores) assert.ok(s.note && s.note.length >= 10, `${c.slug}: ${s.label}`);
  }
});

test("점수 설명에 하지 않은 집계('사용자 평가 종합')를 적지 않는다", () => {
  const src = readFileSync("src/app/picks/vs/[slug]/page.tsx", "utf8");
  assert.doesNotMatch(src, /사용자 평가를 종합/);
  assert.match(src, /이 사이트의 평가/);
});

// 근거 없이 쓰기 쉬운 순위·과장 표현. 사실 재확인을 마친 글(updatedAt 있음)부터 막고, 나머지는 재확인하며 걷어 낸다.
const UNSUPPORTED_CLAIMS = /1티어|압도|업계 최고|국내 최고|세계 최고/;

test("사실 재확인을 마친 항목·비교 글에는 근거 없는 순위·과장 표현이 없다", () => {
  for (const it of allItems().filter((x) => x.updatedAt)) {
    assert.doesNotMatch(JSON.stringify(it), UNSUPPORTED_CLAIMS, it.name);
  }
  for (const c of COMPARISONS.filter((x) => x.updatedAt >= "2026-12-16")) {
    assert.doesNotMatch(JSON.stringify(c), UNSUPPORTED_CLAIMS, c.slug);
  }
});

// "부분 무료" 항목은 제목이 "무료로 어디까지?"라서, 요금 안내에 무료 범위가 없으면 본문이 답하지 못하는 낚시 제목이 된다.
// "29,900원"의 "0원"을 무료로 잘못 세지 않도록 숫자 뒤 "0원"은 뺀다.
const statesFreeRange = (it: PickItem) =>
  /무료|Free|(^|[^\d,])0원/.test(JSON.stringify([it.pricingNote, it.detailContent?.pricingPlans]));

test("다시 쓴 '부분 무료' 도구 페이지는 요금 안내에 무료 범위를 적는다 (제목 '무료로 어디까지?'에 답)", () => {
  assert.equal(statesFreeRange(item({ pricingNote: "구독 정가 월 29,900원" })), false);
  assert.equal(statesFreeRange(item({ pricingNote: "기본 무료 / 프로 월 10달러" })), true);
  for (const c of PICK_CATEGORIES) {
    for (const it of c.groups.flatMap((g) => g.items)) {
      if (!it.updatedAt || it.seoTitle || it.pricing !== "freemium" || pickPageType(it, c.slug) !== "tool") continue;
      assert.ok(statesFreeRange(it), `${it.name}: 무료 범위가 없으면 pricing 을 paid 로 두거나 seoTitle 을 지정`);
    }
  }
});

test("오늘 이후 쓰거나 다시 쓴 글은 기존 양식 길이를 넘지 않는다 (통글 방지)", () => {
  const problems: string[] = [];
  for (const it of allItems().filter((x) => x.updatedAt)) {
    for (const p of pickLengthIssues(it)) problems.push(`${it.name} ${p}`);
  }
  for (const c of COMPARISONS.filter((x) => x.updatedAt >= "2026-12-16")) {
    for (const p of comparisonLengthIssues(c)) problems.push(`${c.slug} ${p}`);
  }
  assert.equal(problems.length, 0, `길이 초과 ${problems.length}곳:\n` + problems.slice(0, 40).join("\n"));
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

// ---------------------------------------------------------------------------
// 검색량 기반 제목 (12/16) — 네이버 실제 검색어(이름 + 의도)로 제목을 짓되, 본문이 답하는 것만
// ---------------------------------------------------------------------------
test("검색량 표는 원자료에서 만든 그대로다 (손으로 고치지 않음)", () => {
  const dir = "scripts/ops/data";
  const files = execFileSync("ls", [dir]).toString().split("\n").filter((f) => f.startsWith("keyword-volume-")).sort();
  const raw = JSON.parse(readFileSync(join(dir, files[files.length - 1]), "utf8"));
  const rebuilt: Record<string, Record<string, number>> = {};
  for (const [k, page] of Object.entries(raw.pages)) {
    const d = demandOf(page as never);
    if (Object.keys(d).length) rebuilt[k] = d;
  }
  assert.deepEqual(SEARCH_DEMAND, rebuilt, "npx tsx scripts/ops/build-search-demand.ts <원자료> 로 다시 만드세요");
});

test("검색량 표의 페이지 주소는 모두 실제 상세 페이지다 (주소가 바뀌면 제목이 조용히 옛 틀로 돌아감)", () => {
  const keys = new Set(listHubs().map((h) => demandKey(h.item, h.categorySlug)));
  const hubs = new Set(listHubs().map((h) => `${h.categorySlug}/${h.hubSlug}`));
  const bad = Object.keys(SEARCH_DEMAND).filter((k) => !keys.has(k) || !hubs.has(k));
  assert.deepEqual(bad, []);
});

test("검색량 제목: 많이 찾는 의도부터, 본문이 답하는 것만, 검색 적은 페이지는 옛 틀", () => {
  const claude = listHubs().find((h) => h.categorySlug === "ai" && h.hubSlug === "claude")!;
  const title = hubMeta(claude.item, "ai").title;
  assert.ok(title.startsWith("클로드 (Claude) 요금제"), title); // 클로드 요금제 월 7만 > 무료
  for (const h of listHubs()) {
    const t = hubMeta(h.item, h.categorySlug).title;
    // 앱 받는 법을 안내하는 페이지가 없다 — 자동 제목은 "다운로드"를 약속하지 않는다
    //   (직접 지정 seoTitle 은 예외: 유디오 "다운로드 안 됨"처럼 본문이 그 질문에 답함)
    if (!h.item.seoTitle) assert.ok(!/다운로드/.test(t), `${h.hubSlug}: ${t}`);
    const intents = demandIntents(h.item, h.categorySlug);
    const toolSingle = pickPageType(h.item, h.categorySlug) === "tool" && !h.item.subItems?.length &&
      intents.length === 1 && intents[0].id !== "contact"; // 일반 서비스 의도 1개는 기존 질문형 제목 유지
    if (!h.item.seoTitle && intents.length && intents[0].volume >= DEMAND_LEAD_MIN && !toolSingle) {
      for (const x of intents) assert.ok(t.includes(x.label), `${h.hubSlug}: ${t} ← ${x.label}`);
    }
  }
  // 쿠팡: 조합 검색이 적고(최대 월 900) "가격"은 상품 가격이라 옛 틀 유지
  const coupang = listHubs().find((h) => h.hubSlug === "coupang")!;
  assert.ok(hubMeta(coupang.item, coupang.categorySlug).title.includes("무료로 어디까지"));
});

// 괄호가 몇 겹까지 겹치는지 — "(평일 … (점심 …))" 같은 겹괄호 찾기용
function maxParenDepth(s: string): number {
  let depth = 0, max = 0;
  for (const ch of s) {
    if (ch === "(") max = Math.max(max, ++depth);
    else if (ch === ")") depth = Math.max(0, depth - 1);
  }
  return max;
}

test("제목에 고객센터를 쓰면 본문에 공식 확인한 번호가 있고 설명 첫머리가 그 번호다", () => {
  for (const h of listHubs()) {
    const m = hubMeta(h.item, h.categorySlug);
    const c = h.item.contact;
    if (m.title.includes("고객센터")) assert.ok(c, `${h.hubSlug}: 번호 없이 고객센터 제목`);
    if (!c) continue;
    assert.match(c.source, /^https:\/\//, `${h.hubSlug}: 출처`);
    assert.match(c.checkedAt, /^\d{4}-\d{2}-\d{2}$/, `${h.hubSlug}: 확인일`);
    assert.ok(c.phone.trim(), `${h.hubSlug}: 번호`);
    assert.ok(m.description.includes(`고객센터 ${c.phone}`), `${h.hubSlug}: 설명에 번호`);
    const first = m.description.slice(0, m.description.indexOf(". ") + 1); // 고객센터 문장
    assert.ok(maxParenDepth(first) <= 1, `${h.hubSlug}: 고객센터 문장에 겹괄호 — ${first}`);
  }
});

test("새 검색 의도 '발급 방법': 범죄경력회보서처럼 발급을 찾고 본문이 답하면 제목에 들어간다", () => {
  const crime = listHubs().find((h) => h.hubSlug === "crime-record")!;
  assert.ok(hubMeta(crime.item, crime.categorySlug).title.startsWith("범죄경력회보서 (경찰청) 발급 방법"));
});

test("국내 서비스(한글 이름) 제목·설명에 '한국어 지원'을 쓰지 않는다 (당연한 말, 검색도 없음)", () => {
  for (const h of listHubs()) {
    if (!/[가-힣]/.test(h.item.name) && !h.item.domestic) continue;
    const m = hubMeta(h.item, h.categorySlug);
    assert.ok(!m.title.includes("한국어 지원") && !m.description.includes("한국어 지원"), `${h.hubSlug}: ${m.title}`);
  }
});

test("IndexNow 알림이 옛 버전을 불러올 수 있다: 데이터 파일의 상대 import 는 모두 꺼내는 목록(PREV_FILES)에 있다", () => {
  // 12/16: picks.ts 가 picks-search-demand.ts 를 import 하자 옛 버전 불러오기가 실패해 한능검 알림이 빠짐
  const missing: string[] = [];
  for (const rel of ["src/lib/picks.ts", "src/lib/comparisons.ts", "src/lib/checklists.ts"]) {
    const src = readFileSync(rel, "utf8");
    for (const m of src.matchAll(/^import[^;]*?from\s+"(\.{1,2}\/[^"]+)"/gm)) {
      const dep = join(rel, "..", m[1]) + ".ts";
      if (!PREV_FILES.includes(dep)) missing.push(`${rel} → ${dep}`);
    }
    assert.ok(!/from\s+"@\//.test(src), `${rel}: @/ 경로 import 는 옛 버전에서 못 불러옴`);
  }
  assert.deepEqual(missing, []);
});

console.log(`\n주소모음 테스트 ${passed}개 통과`);
