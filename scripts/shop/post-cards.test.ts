// 글 맞춤 상품 카드 회귀 테스트 — 실제 쿠팡·AI·Supabase 는 부르지 않는다 (가짜 함수). 실행: npm run test:shop
//  - 카드 이름 정리 · AI 응답 읽기(검색어·상품 번호) · 후보 거르기 · 금지 주제·품목
//  - 딥링크 검사(우리 추적 코드·단축 링크 모양) · 화면 카드 줄 검사 · 글 하나 고르는 흐름(pickCardForPost)
//  - 사진 변환(600×600 흰 바탕 webp) · 표 SQL · 실행 워크플로 일정

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { COUPANG_TRACKING_CODE } from "@/lib/ads-config";
import { CoupangApiError, productUrlOf, type CoupangDeeplink, type CoupangProduct } from "@/lib/coupang-api-core";
import { SEARCH_CALLS_PER_HOUR } from "@/lib/coupang-limits";
import { CARD_HREF_PATTERN, toContextCard } from "@/lib/post-cards";
import type { ShopManualBlock } from "@/lib/shop-post-types";
import {
  CARD_AI_OPTIONS,
  CARD_IMAGE_SIZE,
  KEYWORD_SCHEMA,
  PICK_SCHEMA,
  POST_CARDS_PER_RUN,
  POST_CARDS_RUNS_PER_HOUR,
  cardImagePath,
  cardName,
  checkPartnerLink,
  filterCandidates,
  isBannedProduct,
  isMissingTableError,
  keywordPrompt,
  parseKeywordAnswer,
  parsePickAnswer,
  NONE_POLICY_SINCE,
  NONE_RETRY_DAYS,
  noneDueForRetry,
  forcedTodo,
  parseForcedKeywords,
  pickCardForPost,
  chooseProductForPost,
  pickTargets,
  postExcerpt,
  toCardWebp,
  type PickDeps,
  type PickPost,
} from "./post-cards-core";

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

const root = process.cwd();
const read = (...p: string[]) => readFileSync(join(root, ...p), "utf8");

const product = (id: string, name: string, o: Partial<CoupangProduct> = {}): CoupangProduct => ({
  productId: id,
  name,
  price: 6730,
  image: `https://thumbnail.coupangcdn.com/thumbnails/${id}.jpg`,
  url: `https://link.coupang.com/re/AFFSDP?lptag=${COUPANG_TRACKING_CODE}&pageKey=${id}`,
  isRocket: true,
  isFreeShipping: true,
  rank: 1,
  categoryName: null,
  ...o,
});
const goodLink = (id: string): CoupangDeeplink => ({
  originalUrl: productUrlOf(id),
  shortenUrl: "https://link.coupang.com/a/juvwJ7v5Nc",
  landingUrl: `https://link.coupang.com/re/AFFSDP?lptag=${COUPANG_TRACKING_CODE}&pageKey=${id}&traceid=x`,
});

const BODY_SECRET = "마우스 센서 렌즈에 먼지가 끼면 커서가 튑니다";
const mousePost: PickPost = {
  slug: "20261202-a6c6bd",
  section: "info",
  title: "무선 마우스 커서가 튈 때 해결법",
  blocks: [
    { id: "i1", type: "image", src: "https://x.test/a.webp", alt: "사진" },
    { id: "p1", type: "paragraph", text: `${BODY_SECRET}. 깨끗한 마우스패드 위에서 움직여 보세요.` },
    { id: "h1", type: "heading", level: 2, text: "건전지 확인" },
    { id: "l1", type: "list", ordered: false, items: ["건전지 바꾸기", "수신기 가까이"] },
  ],
};

// 가짜 의존성: 부른 기록을 남긴다
function fakeDeps(o: {
  keyword?: string;
  pick?: string;
  products?: CoupangProduct[] | Error;
  link?: CoupangDeeplink | undefined | Error;
  image?: string | Error;
} = {}) {
  const calls = { ask: [] as string[], search: [] as string[], deeplink: [] as string[], image: [] as string[] };
  const deps: PickDeps = {
    async ask(prompt, schema) {
      calls.ask.push(prompt);
      return schema === KEYWORD_SCHEMA ? (o.keyword ?? '{"keyword":"가죽 마우스패드","why":"깨끗한 패드 위에서 쓰라고 함"}') : (o.pick ?? '{"pick":2,"why":"가죽 패드"}');
    },
    async search(keyword) {
      calls.search.push(keyword);
      if (o.products instanceof Error) throw o.products;
      return o.products ?? [product("111", "천 마우스패드, 블랙"), product("1758732885", "그리디파머스 가죽 마우스 패드, 매트그레이, 1개")];
    },
    async deeplink(url) {
      calls.deeplink.push(url);
      if (o.link instanceof Error) throw o.link;
      return "link" in o ? o.link : goodLink(url.split("/").pop()!);
    },
    async storeImage(productId) {
      calls.image.push(productId);
      if (o.image instanceof Error) throw o.image;
      return o.image ?? `https://example.supabase.co/storage/v1/object/public/shop-images/cards/${productId}.webp`;
    },
  };
  return { deps, calls };
}

async function main() {
  await test("카드 이름: 첫 쉼표 앞까지, 공백 정리, 40자까지 (효능 문구를 붙이지 않는다)", () => {
    assert.equal(cardName("그리디파머스 가죽 마우스 패드, 매트그레이, 1개"), "그리디파머스 가죽 마우스 패드");
    assert.equal(cardName("  창문   단열 뽁뽁이 ，2롤 "), "창문 단열 뽁뽁이");
    assert.equal(cardName("쉼표 없는 이름"), "쉼표 없는 이름");
    const long = "가".repeat(45);
    assert.equal(cardName(long), "가".repeat(40));
    assert.equal(cardName(`${"나".repeat(39)} 다라마, 1개`), "나".repeat(39));
  });

  await test("AI 검색어 응답: JSON 읽기, 없음(빈 문자열·null), 잘못된 응답은 null(다음 실행에 다시)", () => {
    assert.deepEqual(parseKeywordAnswer('{"keyword":"가죽 마우스패드","why":"패드 위에서 쓰라고 함"}'), { keyword: "가죽 마우스패드", why: "패드 위에서 쓰라고 함" });
    assert.deepEqual(parseKeywordAnswer('```json\n{"keyword": "  창문  단열 뽁뽁이 ", "why": "x"}\n```'), { keyword: "창문 단열 뽁뽁이", why: "x" });
    assert.deepEqual(parseKeywordAnswer('{"keyword":"","why":"금융 주제"}'), { keyword: null, why: "금융 주제" });
    assert.deepEqual(parseKeywordAnswer('{"keyword":null,"why":"없음"}'), { keyword: null, why: "없음" });
    assert.deepEqual(parseKeywordAnswer('{"keyword":"null","why":""}'), { keyword: null, why: "" });
    assert.equal(parseKeywordAnswer("검색어는 마우스패드입니다"), null, "JSON 아님");
    assert.equal(parseKeywordAnswer('{"keyword": 3, "why": ""}'), null, "글자가 아님");
    assert.equal(parseKeywordAnswer('{"why":"x"}'), null, "keyword 칸 없음");
    assert.equal(parseKeywordAnswer('{"keyword":"아주 긴 검색어 하나 둘 셋 넷 다섯 여섯","why":""}'), null, "단어가 너무 많음");
    assert.equal(parseKeywordAnswer(`{"keyword":"${"가".repeat(31)}","why":""}`), null, "너무 긺");
    assert.equal(parseKeywordAnswer("[1,2]"), null);
  });

  await test("AI 상품 번호 응답: 1부터 센 번호 → 순번, -1·범위 밖·소수는 없음, 잘못된 응답은 null", () => {
    assert.deepEqual(parsePickAnswer('{"pick":2,"why":"가죽"}', 3), { index: 1, why: "가죽" });
    assert.deepEqual(parsePickAnswer('{"pick":"1","why":""}', 3), { index: 0, why: "" });
    for (const n of ["-1", "0", "4", "99", "1.5"]) assert.equal(parsePickAnswer(`{"pick":${n},"why":""}`, 3)?.index, null, n);
    assert.equal(parsePickAnswer('{"pick":"두번째","why":""}', 3), null);
    assert.equal(parsePickAnswer('{"why":"x"}', 3), null);
    assert.equal(parsePickAnswer("모름", 3), null);
  });

  await test("금지 품목: 의약품·건기식·의료기기·주류·담배·성인용품·상품권 상품은 제외 (글 주제로는 빼지 않음 — 2026-12-15 사장님 지시)", () => {
    for (const n of ["종근당 비타민C 1000", "락토핏 유산균 60포", "오므론 혈압계", "참이슬 소주 360ml", "전자 담배 기기", "신세계 상품권 5만원", "고려 홍삼정", "아큐브 콘택트 렌즈"]) {
      assert.ok(isBannedProduct(n), n);
    }
    for (const n of ["그리디파머스 가죽 마우스 패드", "창문 단열 뽁뽁이", "로지텍 무선 마우스", "액상 세탁세제"]) assert.ok(!isBannedProduct(n), n);
  });

  await test("후보 거르기: 금지 품목·사진 없음·상품번호가 숫자가 아닌 것은 빼고, 검색 순서 유지, 최대 10개", () => {
    const list = [
      product("1", "가죽 마우스패드"),
      product("2", "멀티 비타민 90정"),
      product("3", "사진 없는 패드", { image: null }),
      product("abc", "번호 이상한 패드"),
      product("12345678901234567", "번호가 너무 긴 패드"),
      product("4", "천 마우스패드"),
    ];
    assert.deepEqual(filterCandidates(list).map((p) => p.productId), ["1", "4"]);
    assert.equal(filterCandidates(Array.from({ length: 15 }, (_, i) => product(String(i + 1), `패드 ${i}`))).length, 10);
    assert.deepEqual(filterCandidates([]), []);
  });

  await test("딥링크 검사: 우리 추적 코드(lptag)·link.coupang.com/a/ 단축 링크만 통과 — 다른 계정·일반 링크는 저장 안 함", () => {
    assert.equal(COUPANG_TRACKING_CODE, "AF0866991");
    assert.deepEqual(checkPartnerLink(goodLink("1758732885")), { ok: true, href: "https://link.coupang.com/a/juvwJ7v5Nc" });
    const bad = (l: Partial<CoupangDeeplink> | undefined) => checkPartnerLink(l ? { ...goodLink("1"), ...l } : l);
    assert.equal(bad({ landingUrl: "https://link.coupang.com/re/AFFSDP?lptag=AF1234567&pageKey=1" }).ok, false, "다른 계정 코드");
    assert.equal(bad({ landingUrl: "https://link.coupang.com/re/AFFSDP?lptag=AF08669910&pageKey=1" }).ok, false, "코드 뒤에 글자가 더 붙음");
    assert.equal(bad({ landingUrl: "https://link.coupang.com/re/AFFSDP?pageKey=1&x=lptag=AF0866991" }).ok, false, "lptag 칸이 아님");
    assert.equal(bad({ landingUrl: null }).ok, false, "landingUrl 없음");
    assert.equal(bad({ landingUrl: "이상한 주소" }).ok, false);
    assert.equal(bad({ shortenUrl: "https://www.coupang.com/vp/products/1" }).ok, false, "일반 링크");
    assert.equal(bad({ shortenUrl: "https://link.coupang.com/re/AFFSDP?lptag=AF0866991" }).ok, false, "단축 링크가 아님");
    assert.equal(bad({ shortenUrl: "https://coupa.ng/abc" }).ok, false, "coupa.ng 는 카드 링크 모양이 아님");
    assert.equal(bad({ shortenUrl: "http://link.coupang.com/a/abc" }).ok, false, "http");
    assert.equal(bad(undefined).ok, false, "응답 없음");
    const r = bad({ landingUrl: "https://link.coupang.com/re/AFFSDP?lptag=AF1234567" });
    assert.ok(!r.ok && r.reason.includes("AF0866991") && r.reason.includes("AF1234567"), "로그에 어느 코드인지");
  });

  await test("화면 카드 줄 검사: 우리 단축 링크·이름·사진·상품번호가 있어야 카드, 아니면 null(다이나믹 배너)", () => {
    const row = { product_id: 1758732885, name: " 그리디파머스  가죽 마우스패드 ", image_url: "/img/card-mouse-pad.webp", href: "https://link.coupang.com/a/juvwJ7v5Nc" };
    assert.deepEqual(toContextCard(row), {
      productId: 1758732885,
      name: "그리디파머스 가죽 마우스패드",
      href: "https://link.coupang.com/a/juvwJ7v5Nc",
      src: "/img/card-mouse-pad.webp",
      alt: "그리디파머스 가죽 마우스패드 — 쿠팡에서 보기",
    });
    assert.equal(toContextCard({ ...row, product_id: "1758732885" })?.productId, 1758732885, "bigint 가 글자로 와도");
    assert.ok(toContextCard({ ...row, image_url: "https://x.supabase.co/storage/v1/object/public/shop-images/cards/1.webp" }));
    for (const href of ["https://coupa.ng/abc", "http://link.coupang.com/a/abc", "https://link.coupang.com/re/AFFSDP?lptag=AF0866991", "https://www.coupang.com/vp/products/1", "", null]) {
      assert.equal(toContextCard({ ...row, href }), null, String(href));
    }
    for (const image_url of ["", null, "//evil.test/a.webp", "javascript:alert(1)", "http://x.test/a.webp"]) assert.equal(toContextCard({ ...row, image_url }), null, String(image_url));
    assert.equal(toContextCard({ ...row, name: "  " }), null);
    assert.equal(toContextCard({ ...row, product_id: null }), null);
    assert.equal(toContextCard({ ...row, product_id: 0 }), null);
    assert.equal(toContextCard(null), null);
    assert.equal(toContextCard({ status: "none", reason: "없음" }), null);
  });

  await test("글 본문 뽑기: 문단·소제목·목록·표·박스 속 글만 순서대로, 사진·버튼은 빼고, 길이 제한", () => {
    const blocks: ShopManualBlock[] = [
      { id: "i", type: "image", alt: "사진 설명" },
      { id: "p", type: "paragraph", text: "첫  문단\n이어짐" },
      { id: "h", type: "heading", level: 2, text: "소제목" },
      { id: "c", type: "callout", children: [{ id: "cp", type: "paragraph", text: "박스 속" }] },
      { id: "l", type: "list", ordered: true, items: ["하나", "둘"] },
      { id: "t", type: "table", head: ["이름", "값"], rows: [["a", "1"]] },
      { id: "k", type: "link", product: 0 },
    ];
    assert.equal(postExcerpt(blocks), "첫 문단 이어짐\n소제목\n박스 속\n- 하나\n- 둘\n이름 | 값\na | 1");
    assert.equal(postExcerpt(blocks, 6), "첫 문단 이");
    assert.equal(postExcerpt(blocks, 5), "첫 문단", "자른 끝 공백 정리");
    assert.equal(postExcerpt([]), "");
  });

  await test("대상 고르기: 표에 없는 글만, 받은 순서(최신순) 그대로, 한 번에 최대 4편 (쿠팡 검색 시간당 한도의 절반 이하)", () => {
    // 12/16: 매시 4편 → 15분마다 1편 (시간당 최대 검색 4회는 그대로)
    assert.equal(POST_CARDS_PER_RUN, 1);
    assert.ok(POST_CARDS_PER_RUN * POST_CARDS_RUNS_PER_HOUR * 2 <= SEARCH_CALLS_PER_HOUR, "시간당 검색이 한도의 절반 이하 — 사이트 챗GPT 도구가 같은 키로 쓸 몫");
    const posts = ["f", "e", "d", "c", "b", "a"].map((slug) => ({ slug }));
    assert.deepEqual(pickTargets(posts, new Set(["f", "e"])).map((p) => p.slug), ["d"]);
    assert.deepEqual(pickTargets(posts, new Set()).map((p) => p.slug), ["f"]);
    assert.deepEqual(pickTargets(posts, new Set(["e", "c"]), 4).map((p) => p.slug), ["f", "d", "b", "a"]);
    // 지정 글(최대 4편)이 1편 자리를 넘겨도 음수 slice 로 글이 쏟아지지 않음
    assert.deepEqual(pickTargets(posts, new Set(), 1 - 3), []);
    assert.deepEqual(pickTargets(posts, new Set(posts.map((p) => p.slug))), []);
  });

  await test("글 하나 고르기: 검색어 → 검색 → AI 선택 → 우리 링크 → 사진 → 카드 줄 (로그에 본문·AI 설명 없음)", async () => {
    const { deps, calls } = fakeDeps();
    const out = await pickCardForPost(mousePost, deps);
    assert.equal(out.kind, "card");
    if (out.kind !== "card") return;
    assert.deepEqual(out.save, {
      slug: "20261202-a6c6bd",
      section: "info",
      status: "card",
      keyword: "가죽 마우스패드",
      product_id: 1758732885,
      name: "그리디파머스 가죽 마우스 패드",
      image_url: "https://example.supabase.co/storage/v1/object/public/shop-images/cards/1758732885.webp",
      href: "https://link.coupang.com/a/juvwJ7v5Nc",
      reason: "가죽 패드",
    });
    assert.deepEqual(calls.search, ["가죽 마우스패드"]);
    assert.deepEqual(calls.deeplink, ["https://www.coupang.com/vp/products/1758732885"], "검색 결과 링크가 아니라 일반 상품 주소로 딥링크");
    assert.deepEqual(calls.image, ["1758732885"]);
    assert.ok(calls.ask[0].includes(BODY_SECRET) && calls.ask[0].includes(mousePost.title), "AI 에는 제목·본문 앞부분");
    assert.match(calls.ask[1], /1\. 천 마우스패드, 블랙 · 6,730원 · 로켓배송\n2\. 그리디파머스/, "후보 줄: 번호·이름·가격·로켓");
    assert.ok(!out.log.includes(BODY_SECRET) && !out.log.includes("가죽 패드\"") && !out.log.includes("깨끗한 패드"), "로그에 본문·AI 설명 없음");
    assert.match(out.log, /검색어 "가죽 마우스패드" → 상품 1758732885 "그리디파머스 가죽 마우스 패드"/);
    assert.ok(toContextCard(out.save), "화면 검사도 통과");
  });

  // 12/16 모델 비교 시험(scripts/ops/card-model-compare.ts)이 저장 없이 고르기만 하려고 쓴다
  await test("고르기만(chooseProductForPost): 검색어·상품까지만, 딥링크·사진은 부르지 않음", async () => {
    const { deps, calls } = fakeDeps();
    const out = await chooseProductForPost(mousePost, deps);
    assert.equal(out.kind, "chosen");
    if (out.kind !== "chosen") return;
    assert.equal(out.keyword, "가죽 마우스패드");
    assert.equal(out.product.productId, "1758732885");
    assert.deepEqual(calls.deeplink, []);
    assert.deepEqual(calls.image, []);
  });

  await test("글 하나 고르기: 모든 글에 카드 — 금융 제목도 AI 검색어로 카드, AI 가 -1·범위 밖이면 검색 1위 후보", async () => {
    const finance = fakeDeps();
    const r1 = await pickCardForPost({ ...mousePost, title: "전세자금 대출 갈아타기" }, finance.deps);
    assert.equal(r1.kind, "card", "글 주제로 빼지 않는다");
    assert.equal(finance.calls.ask.length, 2);
    for (const pick of ['{"pick":-1,"why":"안 맞음"}', '{"pick":7,"why":"x"}']) {
      const f = fakeDeps({ pick });
      const r = await pickCardForPost(mousePost, f.deps);
      assert.ok(r.kind === "card" && r.save.product_id === 111, pick);
    }
    // AI 질문 문구: 반드시 하나, 주제로 빼라는 규칙 없음, 품목 금지는 그대로
    assert.match(finance.calls.ask[0], /모든 글에 반드시 하나를 정해/);
    assert.ok(!/무조건 없음/.test(finance.calls.ask[0] + finance.calls.ask[1]));
    assert.match(finance.calls.ask[0], /의약품·건강기능식품\(영양제\)·의료기기·주류·담배·성인용품·상품권은 절대 고르지 마/);
  });

  await test("글 하나 고르기: 그래도 카드 없음(none)이 되는 경우 — AI 가 빈 검색어·금지 품목 검색어·쓸 후보 없음 (자동 재시도 대상)", async () => {
    const noItem = fakeDeps({ keyword: '{"keyword":"","why":"모름"}' });
    const r2 = await pickCardForPost(mousePost, noItem.deps);
    assert.ok(r2.kind === "none" && r2.save.keyword === null && r2.save.href === null);
    assert.equal(noItem.calls.search.length, 0, "쿠팡 검색 안 함");

    const banned = fakeDeps({ keyword: '{"keyword":"멀티 비타민","why":"피로"}' });
    assert.equal((await pickCardForPost(mousePost, banned.deps)).kind, "none");
    assert.equal(banned.calls.search.length, 0);

    const empty = fakeDeps({ products: [product("1", "종합 비타민"), product("2", "사진 없음", { image: null })] });
    const r4 = await pickCardForPost(mousePost, empty.deps);
    assert.ok(r4.kind === "none" && r4.save.keyword === "가죽 마우스패드");
    assert.equal(empty.calls.ask.length, 1, "후보가 없으면 고르기 AI 는 안 부름");
  });

  await test("카드 없음 자동 재시도: 규칙 바꾸기 전 줄은 바로, 그 뒤 줄은 7일마다, 카드 줄은 다시 안 봄", () => {
    const now = new Date("2026-12-20T00:00:00Z");
    assert.equal(NONE_RETRY_DAYS, 7);
    assert.ok(noneDueForRetry({ status: "none", picked_at: "2026-12-15T03:00:00Z" }, now), "예전 규칙으로 카드 없음");
    assert.ok(!noneDueForRetry({ status: "none", picked_at: "2026-12-16T00:00:00Z" }, now), "새 규칙 뒤 4일");
    assert.ok(noneDueForRetry({ status: "none", picked_at: "2026-12-13T00:00:00Z" }, new Date("2026-12-20T00:00:00Z")));
    assert.ok(noneDueForRetry({ status: "none", picked_at: "2026-12-16T00:00:00Z" }, new Date("2026-12-23T00:00:00Z")), "7일 지나면");
    assert.ok(!noneDueForRetry({ status: "card", picked_at: "2026-01-01T00:00:00Z" }, now));
    assert.ok(noneDueForRetry({ status: "none", picked_at: "이상한 값" }, now));
    assert.ok(Date.parse(NONE_POLICY_SINCE) > Date.parse("2026-12-15T02:00:00Z"));
  });

  await test("사장님 지정 검색어: 요청 파일의 '지정: 글주소 = 검색어' 줄만, 모양 틀림·금지 품목·너무 긴 검색어는 버림", () => {
    const m = parseForcedKeywords(["# 설명 줄", "3", "지정: 20261202-2125bb = 전기장판", "지정:20261201-0bba38=  코팅   프라이팬 ", "지정: 2026-abc = 전기장판", "지정: 20261202-aaaaaa = 멀티 비타민", `지정: 20261202-bbbbbb = ${"가".repeat(31)}`].join("\n"));
    assert.deepEqual([...m.entries()], [["20261202-2125bb", "전기장판"], ["20261201-0bba38", "코팅 프라이팬"]]);
    assert.equal(parseForcedKeywords(undefined).size, 0);
    assert.equal(parseForcedKeywords("").size, 0);
  });

  await test("글 하나 고르기: 지정 검색어면 AI 검색어·제목 주제 거르기를 건너뛰고, AI 가 -1 이어도 검색 1위 후보로 카드", async () => {
    const f = fakeDeps({ pick: '{"pick":-1,"why":"안 맞음"}' });
    const out = await pickCardForPost({ ...mousePost, title: "전세자금 대출 갈아타기" }, f.deps, "전기장판");
    assert.equal(out.kind, "card");
    assert.deepEqual(f.calls.search, ["전기장판"], "지정 검색어로 검색");
    assert.equal(f.calls.ask.length, 1, "검색어 AI 는 안 부르고 고르기 AI 만");
    if (out.kind === "card") {
      assert.equal(out.save.keyword, "전기장판");
      assert.equal(out.save.product_id, 111, "AI 가 -1 이면 검색 1위 후보");
    }
    // 금지 품목은 지정해도 카드 없음
    const banned = fakeDeps();
    assert.equal((await pickCardForPost(mousePost, banned.deps, "멀티 비타민")).kind, "none");
    assert.equal(banned.calls.search.length, 0);
  });

  await test("지정 검색어가 있으면 AI 상품 고르기가 막혀도(호출 실패·응답 모양 틀림) 검색 1위로 카드 — Gemini 혼잡 때 멈추지 않게", async () => {
    const failingAi: PickDeps = { ...fakeDeps().deps, ask: async () => Promise.reject(new Error("503 혼잡")) };
    const out = await pickCardForPost(mousePost, failingAi, "가죽 마우스패드");
    assert.equal(out.kind, "card");
    if (out.kind === "card") assert.equal(out.save.product_id, 111);
    assert.equal((await pickCardForPost(mousePost, fakeDeps({ pick: "모름" }).deps, "가죽 마우스패드")).kind, "card");
    // 지정이 없으면 그대로 다음 실행에 다시
    assert.equal((await pickCardForPost(mousePost, failingAi)).kind, "retry");
  });

  await test("지정 글 고르기: 공개 글만, 같은 검색어로 이미 카드가 있으면 건너뜀(매시간 되풀이 방지), 검색어를 바꾸거나 카드 없음이면 다시, 최대 4편", () => {
    const forced = new Map([["a", "전기장판"], ["b", "수건"], ["c", "쌀통"], ["d", "구연산"], ["e", "귤"], ["f", "패딩 세제"], ["z", "숨긴 글"]]);
    const published = new Set(["a", "b", "c", "d", "e", "f"]);
    const rows = [
      { slug: "a", status: "card", keyword: "전기장판" },
      { slug: "b", status: "card", keyword: "수건 걸이" },
      { slug: "c", status: "none", keyword: "쌀통" },
    ];
    assert.deepEqual(forcedTodo(forced, published, rows), ["b", "c", "d", "e"]);
    assert.deepEqual(forcedTodo(forced, published, rows, 10), ["b", "c", "d", "e", "f"]);
    assert.deepEqual(forcedTodo(new Map(), published, rows), []);
  });

  await test("글 하나 고르기: 저장하지 않는 경우 — 쿠팡 한도 초과는 멈춤, 실패는 다시, 링크 검사 실패는 오류", async () => {
    const limited = new CoupangApiError("rate_limited", "한도");
    assert.equal((await pickCardForPost(mousePost, fakeDeps({ products: limited }).deps)).kind, "stop");
    assert.equal((await pickCardForPost(mousePost, fakeDeps({ link: limited }).deps)).kind, "stop");
    assert.equal((await pickCardForPost(mousePost, fakeDeps({ products: new CoupangApiError("upstream", "x") }).deps)).kind, "retry");
    assert.equal((await pickCardForPost(mousePost, fakeDeps({ link: new Error("연결 실패") }).deps)).kind, "retry");
    assert.equal((await pickCardForPost(mousePost, fakeDeps({ keyword: "모름" }).deps)).kind, "retry", "AI 응답 모양이 틀림");
    assert.equal((await pickCardForPost(mousePost, fakeDeps({ pick: "모름" }).deps)).kind, "retry");
    const failingAi: PickDeps = { ...fakeDeps().deps, ask: async () => Promise.reject(new Error("AI 호출 실패")) };
    assert.equal((await pickCardForPost(mousePost, failingAi)).kind, "retry");
    assert.equal((await pickCardForPost(mousePost, fakeDeps({ image: new Error("사진 받기 실패") }).deps)).kind, "retry");

    for (const link of [
      { ...goodLink("1758732885"), landingUrl: "https://link.coupang.com/re/AFFSDP?lptag=AF9999999" },
      { ...goodLink("1758732885"), shortenUrl: "https://www.coupang.com/vp/products/1758732885" },
      undefined,
    ]) {
      const f = fakeDeps({ link });
      const r = await pickCardForPost(mousePost, f.deps);
      assert.equal(r.kind, "error", JSON.stringify(link));
      assert.ok(!("save" in r), "저장할 줄이 없다");
      assert.equal(f.calls.image.length, 0, "사진도 올리지 않는다");
    }
  });

  await test("AI 규칙 문구: 모든 글에 하나 (직접 돕는 물건 먼저, 없으면 같은 상황의 생활용품), 금지 품목", () => {
    const p = keywordPrompt("제목", "본문");
    for (const w of ["반드시 하나", "직접 해결", "생활용품", "의약품", "건강기능식품", "의료기기", "주류", "담배", "성인용품", "상품권", "2~4단어"]) assert.ok(p.includes(w), w);
    assert.ok(!p.includes("없음이면"), "빈 검색어를 권하지 않는다");
    assert.deepEqual(KEYWORD_SCHEMA.required, ["keyword", "why"]);
    assert.deepEqual(PICK_SCHEMA.required, ["pick", "why"]);
  });

  await test("사진: 600×600 흰 바탕(비율 유지) webp, 저장소 경로 cards/<상품번호>.webp (ad·banner 없음)", async () => {
    // 가로로 긴 투명 PNG → 위아래가 흰색으로 채워져야 한다
    const src = await sharp({ create: { width: 400, height: 200, channels: 4, background: { r: 255, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
    const out = await toCardWebp(new Uint8Array(src));
    const meta = await sharp(out).metadata();
    assert.equal(meta.format, "webp");
    assert.equal(meta.width, CARD_IMAGE_SIZE);
    assert.equal(meta.height, CARD_IMAGE_SIZE);
    const { data, info } = await sharp(out).raw().toBuffer({ resolveWithObject: true });
    const px = (x: number, y: number) => Array.from(data.subarray((y * info.width + x) * info.channels, (y * info.width + x) * info.channels + 3));
    for (const [x, y] of [[0, 0], [300, 10], [599, 599], [300, 300]]) assert.ok(px(x, y).every((v) => v >= 245), `(${x},${y}) 흰색: ${px(x, y)}`);
    assert.equal(cardImagePath("1758732885"), "cards/1758732885.webp");
    assert.throws(() => cardImagePath("../x"));
    assert.ok(!/ad|banner/i.test(cardImagePath("1")));
  });

  await test("표 없음 판정: PostgREST 표 없음·SQL 표 없음 오류만", () => {
    assert.ok(isMissingTableError({ code: "PGRST205", message: "Could not find the table 'public.post_product_cards' in the schema cache" }));
    assert.ok(isMissingTableError({ code: "42P01", message: 'relation "public.post_product_cards" does not exist' }));
    assert.ok(isMissingTableError({ message: "Could not find the table 'public.post_product_cards'" }));
    assert.ok(!isMissingTableError({ code: "57014", message: "canceling statement due to statement timeout" }));
    assert.ok(!isMissingTableError(null));
  });

  await test("SQL: 표·기본키·상태 값·카드 칸 검사·공개 읽기(card 만)·쓰기 막음·시험 카드 시드, 다시 실행해도 안전", () => {
    const sql = read("supabase", "post-product-cards.sql");
    assert.match(sql, /create table if not exists public\.post_product_cards \(/);
    for (const col of ["slug text not null", "section text not null default 'info'", "keyword text", "product_id bigint", "name text", "image_url text", "href text", "reason text", "picked_at timestamptz not null default now()", "updated_at timestamptz"]) {
      assert.ok(sql.includes(col), col);
    }
    assert.match(sql, /status text not null check \(status in \('card', 'none'\)\)/);
    assert.match(sql, /primary key \(slug, section\)/);
    assert.ok(sql.includes("href ~ '^https://link\\.coupang\\.com/a/[A-Za-z0-9]+$'"), "카드 줄 링크 모양 (화면 CARD_HREF_PATTERN 과 같음)");
    assert.equal(CARD_HREF_PATTERN.source, "^https:\\/\\/link\\.coupang\\.com\\/a\\/[A-Za-z0-9]+$");
    assert.match(sql, /alter table public\.post_product_cards enable row level security;/);
    assert.match(sql, /revoke insert, update, delete on public\.post_product_cards from anon, authenticated;/);
    assert.match(sql, /drop policy if exists post_product_cards_public_read on public\.post_product_cards;/);
    assert.match(sql, /for select to anon, authenticated using \(status = 'card'\);/);
    assert.ok(!/for (insert|update|delete|all)/i.test(sql), "쓰기 정책 없음 (service role 만)");
    // 시험 카드 (무선마우스 글) — 화면 검사를 통과하는 값, 사진 파일이 있다
    assert.match(sql, /on conflict \(slug, section\) do nothing;/);
    const seed = /values \(\s*'([^']+)', '([^']+)', '([^']+)', '([^']+)', (\d+), '([^']+)',\s*'([^']+)', '([^']+)'/.exec(sql);
    assert.ok(seed, "시드 줄");
    const [, slug, section, status, , pid, name, image, href] = seed!;
    assert.deepEqual([slug, section, status, pid], ["20261202-a6c6bd", "info", "card", "1758732885"]);
    assert.deepEqual(toContextCard({ product_id: Number(pid), name, image_url: image, href })?.href, "https://link.coupang.com/a/juvwJ7v5Nc");
    assert.ok(existsSync(join(root, "public", image)), image);
  });

  await test("관리자 ⚙️ 설정에 Gemini 키 칸이 보인다 (카드 고르기에 씀 — 한도 초과 때 사장님이 직접 바꿈)", () => {
    const page = read("src", "app", "admin", "shop", "page.tsx");
    const only = /only=\{\[([^\]]*)\]\}/.exec(page)?.[1] ?? "";
    assert.ok(only.includes('"gemini"'), "설정 탭 only 목록에 gemini");
    assert.match(read("src", "lib", "shop-config.ts"), /새 프로젝트/, "한도 초과 때 새 프로젝트에서 만들라는 안내");
  });

  await test("실행 워크플로(GitHub): 수동·작업 브랜치 점검 파일만 (매시간 예약은 서버 crontab), 겹치지 않게, 읽기 권한만", () => {
    const wf = read(".github", "workflows", "shop-post-cards.yml");
    assert.ok(!/schedule:/.test(wf), "GitHub 예약은 쓰지 않는다 (한 번도 안 돌았음 — 서버 crontab 으로 옮김)");
    assert.match(wf, /workflow_dispatch:/);
    assert.match(wf, /push:\n\s+branches: \["ccr-\*"\]\n\s+paths: \["\.github\/post-cards-request"\]/);
    assert.match(wf, /concurrency:\n\s+group: shop-post-cards\n\s+cancel-in-progress: false/);
    assert.match(wf, /permissions:\n\s+contents: read/);
    assert.match(wf, /\n\s+npx tsx --tsconfig tsconfig\.json scripts\/shop\/post-cards\.ts/);
    // 지정 검색어는 작업 브랜치 push 때만
    assert.match(wf, /if \[ "\$\{\{ github\.event_name \}\}" = "push" \]; then export POST_CARD_FORCE="\$\(cat \.github\/post-cards-request\)"; fi/);
    assert.match(wf, /SUPABASE_SERVICE_ROLE_KEY: \$\{\{ secrets\.SUPABASE_SERVICE_ROLE_KEY \}\}/);
    assert.ok(existsSync(join(root, ".github", "post-cards-request")), "점검 요청 파일");
    assert.match(JSON.parse(read("package.json")).scripts["test:shop"], /scripts\/shop\/post-cards\.test\.ts/);
    // 실행 파일(GitHub): 공용 실행 코드 + 서명 요청으로 화면 갱신
    const cli = read("scripts", "shop", "post-cards.ts");
    assert.match(cli, /runPostCards\(/);
    assert.match(cli, /requestShopRevalidate\(key, slugs, \{ siteUrl: SITE_URL, section: SECTION \}\)/);
  });

  await test("공용 실행 코드: 표 없으면 안내 후 정상 종료, 실행마다 AI 상태·사용량 초기화(서버 프로세스 재사용), 로그에 본문·키 없음", () => {
    const run = read("scripts", "shop", "post-cards-run.ts");
    assert.match(run, /supabase\/post-product-cards\.sql 을 먼저 실행해야 함/);
    assert.match(run, /resetRunState\(\);/, "지난 실행의 막힌 모델 기억 지우기");
    assert.match(run, /resetUsage\(\);/);
    assert.ok(!/process\.(env|exit)/.test(run), "환경변수·종료는 실행 파일·API 쪽에서만");
    assert.ok(!/console\./.test(run), "로그는 넘겨받은 log 로만");
    assert.ok(!/log\([^)]*(prompt|excerpt|blocks|secrets|why)\b/.test(run), "로그에 본문·키·AI 설명을 찍지 않는다");
  });

  await test("서버 예약 API: 노션 예약과 같은 비밀값 확인, 겹치기 막음(409), 화면 갱신은 같은 서버에서 바로", () => {
    const route = read("src", "app", "api", "shop", "post-cards", "route.ts");
    assert.match(route, /verifyCronSecret\(sb, req\.headers\.get\(CRON_SECRET_HEADER\)\)/);
    assert.match(route, /status: 403/);
    assert.match(route, /if \(running\) return NextResponse\.json\([^)]*\{ status: 409 \}\)/);
    assert.match(route, /finally \{\n\s+running = false;/);
    assert.match(route, /revalidateSection\(SECTION, slugs\)/);
    assert.match(route, /runPostCards\(/);
    assert.ok(!/forcedText/.test(route), "지정 검색어는 GitHub 점검 실행에서만");
  });

  await test("배포: 카드 cron 스크립트 복사 + crontab 15분마다 한 줄 (노션 2분 줄과 함께, 여러 번 배포해도 한 줄씩)", () => {
    const deploy = read(".github", "workflows", "deploy.yml");
    assert.match(deploy, /cp scripts\/server\/notion-cron\.sh scripts\/server\/post-cards-cron\.sh deploy\/ops\//);
    assert.match(deploy, /grep -v -e 'eloan-notion-cron' -e 'eloan-post-cards-cron'/);
    const cron = /echo '([\d,]+) \* \* \* \* \$DEPLOY_DIR\/ops\/post-cards-cron\.sh # eloan-post-cards-cron'/.exec(deploy);
    assert.ok(cron, "카드 crontab 줄");
    assert.equal(cron[1].split(",").length, POST_CARDS_RUNS_PER_HOUR, "crontab 분 수 = POST_CARDS_RUNS_PER_HOUR (쿠팡 한도 계산이 맞게)");
    assert.ok(!cron[1].split(",").includes("2"), "노션 동기화(2분)와 같은 분에 돌지 않음");
    assert.match(deploy, /echo '2 \* \* \* \* \$DEPLOY_DIR\/ops\/notion-cron\.sh # eloan-notion-cron'/);
    assert.match(read(".github", "workflows", "ops-check.yml"), /tail -n 24 \/srv\/eloan\/post-cards-cron\.log/);
  });

  await test("서버 cron 스크립트: 비밀값 헤더로 부르고 결과 한 줄만 기록, 비밀값 없으면 실패 기록, 앞 실행 중이면 건너뜀", async () => {
    const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { execFile } = await import("node:child_process");
    const http = await import("node:http");
    const dir = mkdtempSync(join(tmpdir(), "cards-cron-"));
    const seen: { secret?: string; method?: string }[] = [];
    const server = http.createServer((req, res) => {
      seen.push({ secret: String(req.headers["x-notion-cron-secret"] ?? ""), method: req.method });
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ ok: true, summary: "카드 1 · 카드 없음 0 · 다음에 다시 0 · 오류 0", lines: ["/info/x: 카드"] }));
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    const port = (server.address() as { port: number }).port;
    const script = join(root, "scripts", "server", "post-cards-cron.sh");
    const run = (env: Record<string, string>) =>
      new Promise<number>((resolve) => execFile("bash", [script], { env: { ...process.env, ...env } }, (err) => resolve(err ? Number((err as { code?: number }).code ?? 1) : 0)));
    const base = { ELOAN_APP_DIR: dir, ELOAN_CARDS_LOG: join(dir, "cards.log"), ELOAN_CARDS_URL: `http://127.0.0.1:${port}/api/shop/post-cards`, ELOAN_CARDS_LOCK: join(dir, "lock") };
    try {
      // 비밀값 없음 → 실패 기록, 요청 안 보냄
      assert.equal(await run(base), 1);
      assert.match(readFileSync(base.ELOAN_CARDS_LOG, "utf8"), /실패: \.env 에 NOTION_CRON_SECRET 없음/);
      assert.equal(seen.length, 0);
      // 비밀값 있음 → 헤더로 보내고 결과 한 줄 기록 (글별 기록·비밀값은 남기지 않음)
      writeFileSync(join(dir, ".env"), "NOTION_CRON_SECRET=test-secret-value\n");
      assert.equal(await run(base), 0);
      assert.deepEqual(seen, [{ secret: "test-secret-value", method: "POST" }]);
      const log = readFileSync(base.ELOAN_CARDS_LOG, "utf8");
      assert.match(log, /200 [0-9.]+s 카드 1 · 카드 없음 0 · 다음에 다시 0 · 오류 0/);
      assert.ok(!/test-secret-value|\/info\/x/.test(log), "기록에 비밀값·글별 기록 없음");
      // 앞 실행이 잠금을 쥐고 있으면 요청 없이 건너뜀 (flock 이 있는 서버 — 없으면 이 확인은 생략)
      const { spawn, spawnSync } = await import("node:child_process");
      if (spawnSync("bash", ["-c", "command -v flock"]).status === 0) {
        const holder = spawn("flock", [base.ELOAN_CARDS_LOCK, "sleep", "5"]);
        await new Promise((r) => setTimeout(r, 300));
        assert.equal(await run(base), 0);
        holder.kill();
        assert.equal(seen.length, 1, "두 번째 요청 없음");
        assert.match(readFileSync(base.ELOAN_CARDS_LOG, "utf8"), /건너뜀: 앞 실행이 아직 도는 중/);
      }
    } finally {
      server.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });

  await test("AI 호출 조건: flash 만 (lite 안 씀 — 12/16 사장님 결정), 15분 실행·키점검 시험이 같은 조건을 쓴다", () => {
    assert.equal(CARD_AI_OPTIONS.strongOnly, true);
    assert.match(readFileSync("scripts/shop/post-cards-run.ts", "utf8"), /\.\.\.CARD_AI_OPTIONS/);
    assert.match(readFileSync("scripts/ops/ai-key-check.ts", "utf8"), /\.\.\.CARD_AI_OPTIONS/);
  });

  console.log(`\n글 맞춤 상품 카드 테스트 ${passed}개 통과`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
