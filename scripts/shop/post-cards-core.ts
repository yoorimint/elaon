// 글 맞춤 상품 카드 고르기 — 순수 부분 (네트워크·DB 없음. 외부 호출은 PickDeps 로 받는다 — 테스트: scripts/shop/post-cards.test.ts).
// 실행(쿠팡·AI·Supabase 연결)은 scripts/shop/post-cards.ts, 화면은 src/components/ContextProductCard.tsx.
//
// 글 하나 고르는 순서 (pickCardForPost)
//  1) 제목이 금융·세금·정부 제도·보험·대출·의료·건강 주제면 AI 를 부르지 않고 'none'
//  2) AI 에 제목 + 본문 앞부분을 주고 쿠팡 검색어 (없으면 'none' — 그 글은 다이나믹 배너, 다시 보지 않음)
//  3) 쿠팡 검색 → 후보 거르기(금지 품목·사진·상품번호 없는 것) → AI 가 후보 중 하나 (없으면 'none')
//  4) 딥링크 API 로 우리 파트너스 단축 링크 — 추적 코드·링크 모양이 다르면 저장하지 않고 오류 ('error')
//  5) 상품 사진을 600×600 흰 바탕 webp 로 바꿔 저장소에 올림 → 'card'
//  쿠팡 한도 초과는 'stop'(이번 실행 멈춤), 그 밖의 네트워크·AI 실패는 'retry'(저장하지 않고 다음 실행에 다시)

import sharp from "sharp";
import { COUPANG_TRACKING_CODE } from "@/lib/ads-config";
import { CoupangApiError, SEARCH_LIMIT_MAX, priceText, productUrlOf, type CoupangDeeplink, type CoupangProduct } from "@/lib/coupang-api-core";
import { CARD_HREF_PATTERN, toContextCard, type PostCardStatus } from "@/lib/post-cards";
import { flattenBlocks, type ShopManualBlock } from "@/lib/shop-post-types";

// 실행 횟수·한 번에 볼 글 수: 서버 crontab 이 15분마다(시간당 POST_CARDS_RUNS_PER_HOUR 번 — .github/workflows/deploy.yml) 부르고,
// 한 번에 1편만 본다. 쿠팡 검색 API 가 시간당 약 10회(src/lib/coupang-api.ts 맨 위 주석)이고 글 하나에 검색 1회라
// 시간당 최대 검색은 4회 — 사이트의 챗GPT 도구도 같은 키로 검색하므로 한도의 절반을 넘지 않게.
// 12/16: AI 가 막혀도 재시도가 잦도록 매시 4편 → 15분마다 1편 (시간당 최대 검색 횟수는 그대로).
export const POST_CARDS_RUNS_PER_HOUR = 4;
export const POST_CARDS_PER_RUN = 1;
// 사장님 지정 검색어(작업 브랜치 점검 실행)는 손으로 돌리는 드문 실행이라 따로 최대 4편
export const FORCED_CARDS_PER_RUN = 4;
export const CARD_SEARCH_LIMIT = SEARCH_LIMIT_MAX; // 검색 한 번에 받을 후보 수 (10)
export const BODY_EXCERPT_CHARS = 1500; // AI 에 줄 본문 앞부분
export const PICK_SUMMARY_CHARS = 600; // 상품 고르기 단계에 줄 본문 앞부분
export const CARD_NAME_MAX = 40;
export const KEYWORD_MAX_CHARS = 30;
export const KEYWORD_MAX_WORDS = 5; // 요청은 2~4단어, 한 단어 더는 봐준다
export const CARD_IMAGE_SIZE = 600; // 화면 300 의 2배
export const CARD_IMAGE_QUALITY = 80;
export const CARD_IMAGE_BUCKET = "shop-images";
const MAX_INPUT_PIXELS = 40_000_000;
const REASON_MAX = 300;

// ---------- 제외 규칙 ----------

// 2026-12-15 사장님 지시 "계속 보고 있을 수 없다, 자동으로": 글 주제로 카드를 빼지 않는다 (예전 금융·제도·의료 글 제외 규칙 없앰).
// 모든 생활정보 글에 글과 가장 가까운 물건을 넣고, 못 넣은 글(카드 없음)은 아래 규칙으로 자동 재시도한다.
// 품목 금지(아래 BANNED_PRODUCT_PATTERN)만 그대로 — 의약품·건기식·술 같은 건 어떤 글에도 넣지 않는다.

// 카드에 넣지 않는 상품 (의약품·건강기능식품·의료기기·주류·담배·성인용품·상품권). 검색어·상품명 둘 다 거른다.
// 다른 물건이 같이 걸리는 낱말(예: 와인잔)도 있지만, 금지 품목이 실리는 것보다 카드 하나 덜 쓰는 편이 낫다
export const BANNED_PRODUCT_PATTERN = new RegExp(
  [
    // 의약품
    "의약품", "의약외품", "진통제", "해열제", "감기약", "소화제", "연고", "물파스",
    // 건강기능식품
    "건강기능식품", "영양제", "비타민", "유산균", "프로바이오틱스", "오메가3", "루테인", "홍삼", "밀크씨슬", "콜라겐", "다이어트\\s*보조",
    // 의료기기
    "의료기기", "혈압계", "혈당", "체온계", "보청기", "콘택트\\s*렌즈", "컬러\\s*렌즈", "저주파",
    // 주류
    "주류", "소주", "맥주", "와인", "위스키", "막걸리", "보드카", "사케", "리큐르",
    // 담배
    "담배", "궐련", "니코틴",
    // 성인용품
    "성인용품", "콘돔", "러브젤",
    // 상품권
    "상품권", "기프트\\s*카드", "기프티콘", "모바일\\s*쿠폰",
  ].join("|"),
  "i",
);

export const isBannedProduct = (text: string) => BANNED_PRODUCT_PATTERN.test(text);

// ---------- 글 ----------

// 블록에서 글자만 뽑는다 (문단·소제목·목록·표·박스 속까지, 글 순서대로). 사진·구매 버튼은 뺀다
export function postExcerpt(blocks: ShopManualBlock[], max = BODY_EXCERPT_CHARS): string {
  const lines = flattenBlocks(blocks).flatMap((b) => {
    switch (b.type) {
      case "paragraph":
      case "heading":
        return [b.text];
      case "list":
        return b.items.map((x) => `- ${x}`);
      case "table":
        return [b.head, ...b.rows].map((r) => r.join(" | "));
      default:
        return [];
    }
  });
  const text = lines
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
  return text.length <= max ? text : text.slice(0, max).trimEnd();
}

// 이번 실행에 볼 글: 아직 표에 줄이 없는 글, 최신 글 먼저 (posts 는 최신순으로 받는다)
// 사장님 지정 검색어: 요청 파일(.github/post-cards-request)의 "지정: 글주소 = 검색어" 줄 (작업 브랜치 push 때만 읽음 — 워크플로).
// 그 글은 표에 줄이 있어도(카드 없음 포함) 지정 검색어로 다시 고른다. 글주소·검색어 모양이 틀리거나 금지 품목이면 버린다
export const FORCE_LINE = /^\s*지정\s*:\s*([0-9]{8}-[0-9a-z]{6})\s*=\s*(.+?)\s*$/;
export function parseForcedKeywords(text: string | undefined | null): Map<string, string> {
  const out = new Map<string, string>();
  for (const line of (text ?? "").split(/\r?\n/)) {
    const m = FORCE_LINE.exec(line);
    if (!m) continue;
    const keyword = m[2].replace(/\s+/g, " ").trim();
    if (keyword.length > KEYWORD_MAX_CHARS || isBannedProduct(keyword)) continue;
    out.set(m[1], keyword);
  }
  return out;
}

// 지정 검색어 중 이번에 실제로 볼 글: 공개된 글이고, 표에 이미 "같은 검색어로 고른 카드"가 있는 글은 뺀다
// (지정 줄을 파일에 남겨 둔 채 매시간 다시 실행해도 같은 글을 되풀이하지 않고 다음 지정 글로 넘어가게)
export function forcedTodo(
  forced: ReadonlyMap<string, string>,
  published: ReadonlySet<string>,
  rows: readonly { slug: string; status: string; keyword?: string | null }[],
  max = FORCED_CARDS_PER_RUN,
): string[] {
  const doneWith = new Map(rows.filter((r) => r.status === "card").map((r) => [r.slug, r.keyword ?? null]));
  return [...forced]
    .filter(([slug, keyword]) => published.has(slug) && doneWith.get(slug) !== keyword)
    .map(([slug]) => slug)
    .slice(0, max);
}

export function pickTargets<T extends { slug: string }>(posts: readonly T[], done: ReadonlySet<string>, max = POST_CARDS_PER_RUN): T[] {
  // max 가 0 이하면 아무것도 (slice 에 음수를 넘기면 "뒤에서 빼고 전부"가 되므로 막는다)
  return max > 0 ? posts.filter((p) => !done.has(p.slug)).slice(0, max) : [];
}

// 카드 없음(none) 줄 자동 재시도 — 사장님이 지켜보지 않아도 결국 모든 글에 카드가 붙게.
//  - 규칙을 바꾸기 전(NONE_POLICY_SINCE)에 "카드 없음"이 된 줄은 바로 다시
//  - 그 뒤에 카드 없음이 된 줄(검색 결과가 전부 금지 품목 등)은 NONE_RETRY_DAYS 일마다 다시
export const NONE_POLICY_SINCE = "2026-12-15T05:00:00Z";
export const NONE_RETRY_DAYS = 7;
export function noneDueForRetry(row: { status: string; picked_at: string }, now: Date = new Date()): boolean {
  if (row.status !== "none") return false;
  const at = Date.parse(row.picked_at);
  if (!Number.isFinite(at)) return true;
  return at < Date.parse(NONE_POLICY_SINCE) || now.getTime() - at >= NONE_RETRY_DAYS * 86_400_000;
}

// ---------- AI ----------

// 카드 고르기 AI 호출 조건 (15분 실행·키점검 실전 시험이 같이 쓴다).
// flash 만 쓴다 (lite 안 씀 — 사장님 결정 12/16). 막히면 저장하지 않고 15분 뒤 다시 시도한다.
// 근거: 12/16 lite 비교 시험(scripts/ops/card-model-compare.ts)에서 5편 중 2편은 flash 와 같은 상품, 2편은 flash 쪽이 글에 더 맞았고,
// lite 도 503 이 나서 막힘을 피하지 못했다. 새 글은 하루 2편 안팎이라 자주 다시 시도하는 편이 낫다.
export const CARD_AI_OPTIONS = { maxOutputTokens: 1024, strongOnly: true, timeoutMs: 60_000 } as const;

export const KEYWORD_SCHEMA = {
  type: "object",
  properties: {
    keyword: { type: "string", description: "쿠팡 검색어 2~4단어 (브랜드·모델명 없이). 맞는 물건이 없으면 빈 문자열" },
    why: { type: "string", description: "그 물건이 글의 어떤 문제를 돕는지, 또는 없는 이유 한 문장" },
  },
  required: ["keyword", "why"],
} as const;

export const PICK_SCHEMA = {
  type: "object",
  properties: {
    pick: { type: "integer", description: "가장 맞는 후보 번호. 맞는 후보가 없으면 -1" },
    why: { type: "string", description: "고른 이유 또는 없는 이유 한 문장" },
  },
  required: ["pick", "why"],
} as const;

const TOPIC_RULES = `- 의약품·건강기능식품(영양제)·의료기기·주류·담배·성인용품·상품권은 절대 고르지 마.`;

export function keywordPrompt(title: string, excerpt: string): string {
  return `너는 생활정보 글 옆에 붙일 쿠팡 상품 1개를 정하는 편집자야.
모든 글에 반드시 하나를 정해. 이 글을 읽는 사람이 겪는 문제를 직접 해결하거나 글에서 하라고 한 일을 하는 데 쓰이는 물건을 먼저 찾고,
그런 물건이 없는 글(예: 세금·제도·보험 글)은 그 글을 읽는 사람이 같은 상황에서 쓸 만한 생활용품을 정해 (예: 연말정산 글 → "영수증 정리 파일").
규칙:
- 검색어는 2~4단어의 일반 상품 이름 (브랜드·모델명 없이). 예: "가죽 마우스패드", "창문 단열 뽁뽁이"
${TOPIC_RULES}
- why 에는 그 물건이 글의 어떤 상황에 쓰이는지 한 문장.

[제목] ${title}
[본문 앞부분]
${excerpt}`;
}

export function pickPrompt(o: { title: string; summary: string; keyword: string; why: string; candidates: CoupangProduct[] }): string {
  return `아래 생활정보 글 옆에 붙일 쿠팡 상품을 후보 중에서 하나 골라.
글을 읽는 사람에게 가장 맞는 상품의 번호를 pick 에 적어. 정말 하나도 맞지 않을 때만 -1 (그래도 검색 1위 후보가 들어간다).
상품명에 적힌 것만 보고 판단해. 검색어와 다른 종류의 물건·세트 구성이 이상한 상품은 피해.
${TOPIC_RULES}

[제목] ${o.title}
[이 물건이 필요한 이유] ${o.why}
[검색어] ${o.keyword}
[글 앞부분]
${o.summary}

[후보]
${candidateLines(o.candidates).join("\n")}`;
}

// 후보 줄 (번호는 1부터): 번호. 이름 · 가격 · 로켓배송
export function candidateLines(candidates: readonly CoupangProduct[]): string[] {
  return candidates.map((p, i) => [`${i + 1}. ${p.name}`, priceText(p.price) ?? "가격 모름", ...(p.isRocket ? ["로켓배송"] : [])].join(" · "));
}

// AI 응답에서 JSON 객체 하나 (코드 울타리·앞뒤 말이 붙어 와도). 못 읽으면 null
export function parseJsonObject(text: string): Record<string, unknown> | null {
  const s = text.replace(/```(?:json)?/gi, "");
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const v = JSON.parse(s.slice(start, end + 1)) as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const reasonText = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, REASON_MAX) : "");

// 검색어 응답 → { keyword(없음이면 null), why }. 모양이 틀리면 null (AI 실패 — 저장하지 않고 다음 실행에 다시)
export function parseKeywordAnswer(text: string): { keyword: string | null; why: string } | null {
  const o = parseJsonObject(text);
  if (!o || !("keyword" in o)) return null;
  const why = reasonText(o.why);
  if (o.keyword === null) return { keyword: null, why };
  if (typeof o.keyword !== "string") return null;
  const keyword = o.keyword.replace(/["'“”‘’]/g, "").replace(/\s+/g, " ").trim();
  if (!keyword || /^(null|none|없음)$/i.test(keyword)) return { keyword: null, why };
  if (keyword.length > KEYWORD_MAX_CHARS || keyword.split(" ").length > KEYWORD_MAX_WORDS) return null;
  return { keyword, why };
}

// 상품 고르기 응답 → { index(0부터, 없음이면 null), why }. 범위 밖·정수 아닌 번호는 없음(-1) 취급. 모양이 틀리면 null (AI 실패)
export function parsePickAnswer(text: string, count: number): { index: number | null; why: string } | null {
  const o = parseJsonObject(text);
  if (!o) return null;
  const raw = o.pick;
  const n = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
  if (Number.isNaN(n)) return null;
  const why = reasonText(o.why);
  return Number.isInteger(n) && n >= 1 && n <= count ? { index: n - 1, why } : { index: null, why };
}

// ---------- 쿠팡 ----------

// 카드 후보: 상품번호(숫자 15자리까지 — 표의 bigint·화면 숫자로 정확히 담기게)·사진이 있고 금지 품목이 아닌 것 (검색 순서 그대로)
export function filterCandidates(products: readonly CoupangProduct[]): CoupangProduct[] {
  return products.filter((p) => /^\d{1,15}$/.test(p.productId) && !!p.image && !isBannedProduct(p.name)).slice(0, CARD_SEARCH_LIMIT);
}

// 딥링크 응답 검사 (사장님 요구: 다른 계정 링크·일반 링크는 절대 저장하지 않는다)
//  - shortenUrl 이 우리 단축 링크 모양(link.coupang.com/a/…)
//  - landingUrl 의 lptag 가 우리 추적 코드
export function checkPartnerLink(
  link: Pick<CoupangDeeplink, "shortenUrl" | "landingUrl"> | null | undefined,
  trackingCode = COUPANG_TRACKING_CODE,
): { ok: true; href: string } | { ok: false; reason: string } {
  if (!link) return { ok: false, reason: "딥링크 응답에 이 상품 링크가 없음" };
  const href = link.shortenUrl.trim();
  if (!CARD_HREF_PATTERN.test(href)) return { ok: false, reason: "단축 링크가 link.coupang.com/a/ 모양이 아님" };
  let tag: string | null = null;
  try {
    tag = link.landingUrl ? new URL(link.landingUrl).searchParams.get("lptag") : null;
  } catch {
    tag = null;
  }
  if (tag !== trackingCode) return { ok: false, reason: `추적 코드가 우리 코드(${trackingCode})가 아님 (${tag ? `받은 코드 ${tag.slice(0, 20)}` : "코드 없음"})` };
  return { ok: true, href };
}

// 카드 이름: 쿠팡 상품명의 첫 쉼표 앞, 공백 정리, 40자까지 (효능·수식어를 지어 넣지 않는다)
// 예: "그리디파머스 가죽 마우스 패드, 매트그레이, 1개" → "그리디파머스 가죽 마우스 패드"
export function cardName(productName: string): string {
  const head = productName.split(/[,，]/)[0].replace(/\s+/g, " ").trim();
  return head.length <= CARD_NAME_MAX ? head : head.slice(0, CARD_NAME_MAX).trim();
}

// ---------- 사진 ----------

// 저장소 경로 (파일 이름에 ad·banner 같은 낱말을 쓰지 않는다 — 광고 차단 필터)
export function cardImagePath(productId: string): string {
  if (!/^\d{1,20}$/.test(productId)) throw new Error("상품 번호가 숫자가 아님");
  return `cards/${productId}.webp`;
}

// 상품 사진 → 600×600 흰 바탕(비율 유지, 남는 곳은 흰색) webp
export async function toCardWebp(bytes: Uint8Array): Promise<Uint8Array> {
  const out = await sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS })
    .rotate()
    .resize(CARD_IMAGE_SIZE, CARD_IMAGE_SIZE, { fit: "contain", background: "#ffffff" })
    .flatten({ background: "#ffffff" })
    .webp({ quality: CARD_IMAGE_QUALITY })
    .toBuffer();
  return new Uint8Array(out);
}

// ---------- 저장 ----------

// 표가 아직 없음 (supabase/post-product-cards.sql 실행 전). PGRST205 = PostgREST 가 표를 못 찾음, 42P01 = 표 없음
export function isMissingTableError(error: { code?: string | null; message?: string | null } | null | undefined): boolean {
  if (!error) return false;
  if (error.code === "PGRST205" || error.code === "42P01") return true;
  return /could not find the table|relation .* does not exist/i.test(error.message ?? "");
}

export type PostCardSave = {
  slug: string;
  section: string;
  status: PostCardStatus;
  keyword: string | null;
  product_id: number | null;
  name: string | null;
  image_url: string | null;
  href: string | null;
  reason: string;
};

// ---------- 글 하나 고르기 ----------

export type PickDeps = {
  // AI 호출 → 응답 글자 (JSON). 실패는 던진다
  ask(prompt: string, schema: Record<string, unknown>): Promise<string>;
  search(keyword: string): Promise<CoupangProduct[]>;
  // 일반 상품 주소 → 딥링크 (없으면 undefined)
  deeplink(url: string): Promise<CoupangDeeplink | undefined>;
  // 상품 사진 주소 → 저장소 공개 주소 (내려받기·변환·올리기)
  storeImage(productId: string, imageUrl: string): Promise<string>;
};

export type PickPost = { slug: string; section: string; title: string; blocks: ShopManualBlock[] };

// 결과
//  card / none: 표에 저장
//  retry: 저장하지 않고 다음 실행에 다시 (AI·네트워크·사진 실패)
//  stop: 쿠팡 한도 초과 — 이번 실행은 여기서 멈춤
//  error: 링크 검사 실패 — 저장하지 않고 오류로 남김 (실행을 실패로 표시)
// log 는 공개 로그에 찍어도 되는 것만 (검색어·상품 번호·카드 이름·이유 종류 — 본문·AI 설명은 넣지 않는다)
export type PickOutcome =
  | { kind: "card" | "none"; save: PostCardSave; log: string }
  | { kind: "retry" | "stop" | "error"; log: string };

const short = (e: unknown) => (e instanceof Error ? e.message : String(e)).replace(/\s+/g, " ").slice(0, 160);

// forcedKeyword: 사장님이 정한 검색어 (지정 요청 — parseForcedKeywords). 있으면 AI 검색어 단계를 건너뛴다 (금지 품목 거르기·링크 검사는 그대로)
const FORCED_TOP_PICK = { index: null, why: "AI 상품 고르기가 막혀 지정 검색어의 검색 1위" } as const;

// 1~3단계(검색어 → 쿠팡 검색 → AI 선택)만: 링크·사진·저장 없이 "무엇을 골랐는지"까지.
// pickCardForPost 와 모델 비교 시험(scripts/ops/card-model-compare.ts)이 같이 쓴다.
export type ProductChoice = { kind: "chosen"; keyword: string; product: CoupangProduct; why: string };

export async function chooseProductForPost(
  post: PickPost,
  deps: Pick<PickDeps, "ask" | "search">,
  forcedKeyword: string | null = null,
): Promise<ProductChoice | PickOutcome> {
  const base = { slug: post.slug, section: post.section, product_id: null, name: null, image_url: null, href: null };
  const none = (keyword: string | null, reason: string, log: string): PickOutcome => ({ kind: "none", save: { ...base, status: "none", keyword, reason }, log });

  // 1) 검색어
  let ans: { keyword: string | null; why: string } | null;
  if (forcedKeyword) {
    ans = { keyword: forcedKeyword, why: "사장님 지정 검색어" };
  } else {
    try {
      ans = parseKeywordAnswer(await deps.ask(keywordPrompt(post.title, postExcerpt(post.blocks)), KEYWORD_SCHEMA));
    } catch (e) {
      return { kind: "retry", log: `AI 검색어 실패 — 다음 실행에 다시 (${short(e)})` };
    }
  }
  if (!ans) return { kind: "retry", log: "AI 검색어 응답 모양이 틀림 — 다음 실행에 다시" };
  if (!ans.keyword) return none(null, ans.why || "AI: 맞는 물건 없음", "AI: 맞는 물건 없음");
  const keyword = ans.keyword;
  if (isBannedProduct(keyword)) return none(keyword, `금지 품목 검색어 (${ans.why})`.slice(0, REASON_MAX), `검색어 "${keyword}" 가 금지 품목`);

  // 2) 쿠팡 검색 → 후보
  let products: CoupangProduct[];
  try {
    products = await deps.search(keyword);
  } catch (e) {
    if (e instanceof CoupangApiError && e.code === "rate_limited") return { kind: "stop", log: `쿠팡 한도 초과 — 이번 실행은 여기서 멈춤 (${short(e)})` };
    return { kind: "retry", log: `쿠팡 검색 실패 — 다음 실행에 다시 (${short(e)})` };
  }
  const candidates = filterCandidates(products);
  if (!candidates.length) return none(keyword, "검색 결과에 쓸 수 있는 상품 없음", `검색어 "${keyword}" — 쓸 수 있는 후보 없음 (검색 ${products.length}개)`);

  // 3) AI 가 후보 중 하나
  let pick: ReturnType<typeof parsePickAnswer>;
  try {
    const summary = postExcerpt(post.blocks, PICK_SUMMARY_CHARS);
    pick = parsePickAnswer(await deps.ask(pickPrompt({ title: post.title, summary, keyword, why: ans.why, candidates }), PICK_SCHEMA), candidates.length);
  } catch (e) {
    // 지정 검색어는 이미 글에 맞춘 구체적인 말이라 AI 가 막혀도 검색 1위 후보로 간다 (Gemini 혼잡 때 멈추지 않게)
    if (forcedKeyword) pick = FORCED_TOP_PICK;
    else return { kind: "retry", log: `AI 상품 고르기 실패 — 다음 실행에 다시 (${short(e)})` };
  }
  if (!pick && forcedKeyword) pick = FORCED_TOP_PICK;
  if (!pick) return { kind: "retry", log: "AI 상품 고르기 응답 모양이 틀림 — 다음 실행에 다시" };
  // AI 가 맞는 후보가 없다고 해도 검색 1위 후보 (모든 글에 카드 — 금지 품목은 후보에서 이미 빠짐)
  return { kind: "chosen", keyword, product: candidates[pick.index ?? 0], why: pick.why };
}

export async function pickCardForPost(post: PickPost, deps: PickDeps, forcedKeyword: string | null = null): Promise<PickOutcome> {
  const choice = await chooseProductForPost(post, deps, forcedKeyword);
  if (choice.kind !== "chosen") return choice;
  const { keyword, product } = choice;
  const base = { slug: post.slug, section: post.section, product_id: null, name: null, image_url: null, href: null };

  // 4) 우리 파트너스 단축 링크
  let link: CoupangDeeplink | undefined;
  try {
    link = await deps.deeplink(productUrlOf(product.productId));
  } catch (e) {
    if (e instanceof CoupangApiError && e.code === "rate_limited") return { kind: "stop", log: `쿠팡 딥링크 한도 초과 — 이번 실행은 여기서 멈춤 (${short(e)})` };
    return { kind: "retry", log: `쿠팡 딥링크 실패 — 다음 실행에 다시 (${short(e)})` };
  }
  const checked = checkPartnerLink(link);
  if (!checked.ok) return { kind: "error", log: `상품 ${product.productId} 링크 검사 실패 — 저장 안 함: ${checked.reason}` };

  // 5) 사진
  let imageUrl: string;
  try {
    imageUrl = await deps.storeImage(product.productId, product.image ?? "");
  } catch (e) {
    return { kind: "retry", log: `상품 ${product.productId} 사진 저장 실패 — 다음 실행에 다시 (${short(e)})` };
  }

  const name = cardName(product.name);
  const save: PostCardSave = { ...base, status: "card", keyword, product_id: Number(product.productId), name, image_url: imageUrl, href: checked.href, reason: choice.why };
  // 화면이 쓰는 검사를 저장 전에도 한 번 (통과 못 하면 화면에 안 나오는 줄을 만들지 않게)
  if (!toContextCard(save)) return { kind: "error", log: `상품 ${product.productId} 카드 값 검사 실패 — 저장 안 함` };
  return { kind: "card", save, log: `검색어 "${keyword}" → 상품 ${product.productId} "${name}"` };
}
