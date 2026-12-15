import type { SlotLike } from "@/lib/bar-rotation";

// 사이트 광고 설정. 배너 교체·문구 수정은 이 파일만 고치면 된다.

// Google 애드센스: 2026-12 승인 탈락 → 사장님 지시로 스크립트·확인 메타·public/ads.txt 를 모두 뺐다 (쿠팡 파트너스만 씀).
// 다시 신청하려면 게시자 번호 ca-pub-7521397660882740 으로 셋을 되돌린다 (git 기록: "애드센스 제거" 커밋).

// 우리 쿠팡 파트너스 계정의 추적 코드 (다이나믹 배너 설정, 글 맞춤 상품 카드 링크 검사가 같이 쓴다).
// 파트너스 링크가 우리 계정 것인지는 이 코드(landingUrl 의 lptag)로 확인한다 — scripts/shop/post-cards-core.ts checkPartnerLink
export const COUPANG_TRACKING_CODE = "AF0866991";

// 쿠팡 파트너스 다이나믹 배너 (파트너스 → 링크 생성 → 다이나믹 배너 에서 발급한 값).
// 지금은 쿠팡 링크가 없는 쇼핑 글의 하단 바(ShopProductBottomBar → GenericBottomBar)에서만 쓴다
export const COUPANG_BOTTOM_BANNER: CoupangDynamicBanner = {
  id: 976950,
  trackingCode: COUPANG_TRACKING_CODE,
  subId: null,
  template: "carousel",
  width: 320,
  height: 100,
};

export const COUPANG_SCRIPT_SRC = "https://ads-partners.coupang.com/g.js";

// 쿠팡 다이나믹 배너 설정 모양 (파트너스에서 받은 코드의 new PartnersCoupang.G({...}) 안 값)
export type CoupangDynamicBanner = {
  id: number;
  trackingCode: string;
  subId?: string | null;
  template: string;
  width: number;
  height: number;
  tsource?: string;
};

// ===== 글 안 쿠팡 다이나믹 배너 (300×300) =====
// 2026-12-15 사장님 지시: 글 첫 문단 아래·중간·끝에 하나씩. 자리마다 배너를 따로 받았다 —
// 배너 속 클릭은 쿠팡 틀(iframe) 안이라 우리 사이트가 셀 수 없어서, 쿠팡 파트너스 리포트에서 배너(자리)별로 본다.
// 노출은 우리가 센다(statId — 관리자 화면 "하단 배너 클릭률" 표의 '글 안 쿠팡 배너' 줄).
export type InlineBannerPosition = "top" | "mid" | "end";
const inlineBanner = (id: number): CoupangDynamicBanner => ({ id, trackingCode: COUPANG_TRACKING_CODE, template: "carousel", width: 300, height: 300, tsource: "" });
export const INLINE_COUPANG_BANNERS: Record<InlineBannerPosition, { statId: string; label: string; banner: CoupangDynamicBanner }> = {
  top: { statId: "inline_top", label: "첫 문단 아래", banner: inlineBanner(1066688) },
  mid: { statId: "inline_mid", label: "글 중간", banner: inlineBanner(1066689) },
  end: { statId: "inline_end", label: "글 끝", banner: inlineBanner(1066690) },
};
// 관리자 집계 표에 이름을 붙이기 위한 묶음 (클릭은 쿠팡 리포트에서 — 여기 클릭 수는 늘 0)
export const INLINE_BANNER_STAT_SLOT = {
  id: "slot_inline",
  label: "글 안 쿠팡 배너 (클릭은 쿠팡 리포트)",
  bars: (Object.keys(INLINE_COUPANG_BANNERS) as InlineBannerPosition[]).map((k) => ({ id: INLINE_COUPANG_BANNERS[k].statId, label: INLINE_COUPANG_BANNERS[k].label })),
} as const;
// 넣는 곳 (2026-12-15 사장님 지시: 쇼핑 글만 빼고 전부) — 생활정보·블로그 글(SectionPostPage)과
// 주소모음 화면(/picks/[slug] · /picks/[slug]/[hub] · /picks/checklist/[slug] · /picks/vs/[slug] — 각 화면에 자리를 직접 넣음).
// 쇼핑 글은 상품 링크·상품 바가 따로 있어서 넣지 않는다.
export const INLINE_BANNER_SECTIONS: readonly string[] = ["info", "blog"];
export function showsInlineBanners(section: string): boolean {
  return INLINE_BANNER_SECTIONS.includes(section);
}

// ===== 글 맞춤 상품 카드 =====
// 2026-12-15 사장님 지시: 생활정보 글 전부(앞으로 자동 게시되는 글도)의 "첫 문단 아래" 쿠팡 배너를 글 내용에 맞는 상품 카드로.
// 블로그·쇼핑·주소모음은 그대로, 가운데·끝 배너도 그대로.
// - 카드: 상품 사진·이름·"쿠팡에서 보기" 버튼 (src/components/ContextProductCard.tsx). 가격은 자주 바뀌어 적지 않는다.
// - 글마다 카드는 저장 표 post_product_cards (supabase/post-product-cards.sql) 에 있다 — 화면은 src/lib/post-cards-server.ts 로 읽는다.
//   카드를 고르는 일: GitHub Actions "shop post cards" 가 매시 새 글 몇 편씩 (scripts/shop/post-cards.ts — AI 검색어 → 쿠팡 검색 → AI 선택).
//   맞는 상품이 없는 글(표에 'none')·표가 없을 때·읽기 오류는 예전처럼 쿠팡 다이나믹 배너.
// - 우리 링크라 노출·클릭을 우리가 센다 — 카드 전부 공통 집계 id 하나 (관리자 표 '첫 문단 아래 상품 카드' 줄).
//   같은 자리의 쿠팡 배너(inline_top)와 비교할 수 있다.
// - 우리가 고른 상품을 추천하는 것이라 카드 아래에 고지 문구 (공정위 추천·보증 심사지침, 쿠팡 파트너스 운영정책).
// - 사진은 쿠팡 상품 사진을 받아 우리 저장소에 둔다 (쿠팡 사진 서버는 광고 차단 필터에 막힐 수 있음). 파일 이름에 ad·banner 금지.
export type ContextProductCard = {
  productId: number; // 쿠팡 상품 번호 (기록용)
  name: string; // 카드에 보일 상품 이름 (쿠팡 상품명을 줄인 것 — 없는 효능을 지어 넣지 않는다)
  href: string; // 우리 쿠팡 파트너스 단축 링크 (link.coupang.com/a/…)
  src: string; // 상품 사진 (사이트 안 경로 또는 저장소 주소)
  alt: string;
};
// 카드를 넣는 섹션 (생활정보만). 이 섹션 글 화면만 표를 읽는다
export const CONTEXT_CARD_SECTIONS: readonly string[] = ["info"];
export function showsContextCard(section: string): boolean {
  return CONTEXT_CARD_SECTIONS.includes(section);
}
// 노출·클릭 집계 id (모든 카드 공통)
export const CONTEXT_CARD_STAT_ID = "inline_top_card";
export const CONTEXT_CARD_STAT_SLOT = {
  id: "slot_ctx_card",
  label: "글 맞춤 상품 카드",
  bars: [{ id: CONTEXT_CARD_STAT_ID, label: "첫 문단 아래 상품 카드" }],
} as const;

// 사이트 하단 고정 순환 바(SiteBottomBar — 사주데이·유행템·책)를 띄울지. 2026-12-15 사장님 지시로 끔 (글 안 배너로 대신).
// 다시 켜려면 true — 배너 목록(BAR_SLOTS)·집계 코드는 그대로 남아 있다
export const SITE_BOTTOM_BAR_ENABLED = false;

// 쿠팡 배너가 광고 차단 등으로 안 뜰 때 대신 보여줄 자체 배너
// (link.coupang.com 파트너스 링크라 클릭·구매 수수료는 정상 집계)
export const COUPANG_FALLBACK = {
  href: "https://link.coupang.com/a/iCc9fK1iSa", // 골드박스(오늘의 특가)
  emoji: "🚀",
  title: "오늘의 쿠팡 특가",
  subtitle: "로켓배송 할인 상품",
  cta: "보러가기",
} as const;

// 이 시간 안에 쿠팡 배너가 안 뜨면 대체 배너로 전환
export const COUPANG_LOAD_TIMEOUT_MS = 8000;

// 공정위 추천·보증 심사지침상 필수 고지 문구 (배너 바로 아래 노출)
export const COUPANG_DISCLOSURE =
  "이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";

// 하단 순환 바를 숨길 경로 (앞부분 일치)
export const BOTTOM_BANNER_HIDDEN_PATHS = ["/admin"];

// 글 화면(/섹션/글주소) 판정 — RSS 같은 .xml 주소는 글 화면이 아님
const isPostPathIn = (base: string, path: string): boolean => path.startsWith(`${base}/`) && /^[^/]+$/.test(path.slice(base.length + 1)) && !path.endsWith(".xml");

// 쇼핑 글 화면(/shop/글주소)은 순환 바 대신 그 글의 상품 바를 글 화면이 직접 띄운다 (ShopProductBottomBar)
export function isShopPostPath(path: string): boolean {
  return isPostPathIn("/shop", path);
}

// 생활정보 글 화면(/info/글주소) 판정
export function isInfoPostPath(path: string): boolean {
  return isPostPathIn("/info", path);
}

// 블로그 글 화면(/blog/글주소) 판정
export function isBlogPostPath(path: string): boolean {
  return isPostPathIn("/blog", path);
}

// 하단 순환 바(SiteBottomBar)를 띄우지 않을 화면: 관리자 + 쇼핑 글(그 글의 상품 바가 따로 뜸).
// 생활정보 글은 "관련 구매 가이드" 바를 다시 켰을 때만(INFO_GUIDE_BAR_ENABLED) 숨긴다 — 그때는 글 화면이 가이드 바를 직접 띄운다.
export function hidesSiteBottomBar(path: string): boolean {
  return BOTTOM_BANNER_HIDDEN_PATHS.some((p) => path.startsWith(p)) || isShopPostPath(path) || (INFO_GUIDE_BAR_ENABLED && isInfoPostPath(path));
}

// 상품 바 버튼 문구
export const SHOP_PRODUCT_BAR_CTA = "오늘 가격 확인하기";

// 생활정보 글 하단 "관련 쇼핑 글" 바 앞머리 (광고가 아닌 사이트 안 링크라 쿠팡 고지 문구 없음)
export const INFO_GUIDE_BAR_LABEL = "📖 관련 구매 가이드";

// 생활정보 글 하단 "관련 쇼핑 글" 바를 띄울지. 2026-11-17 사장님 결정으로 일단 끔 → 생활정보 글도 하단 순환 바.
// 다시 켜려면 true 로 (그러면 생활정보 글은 순환 바 대신 가이드 바 — 같은 카테고리 쇼핑 글이 없으면 바 없음).
export const INFO_GUIDE_BAR_ENABLED = false;

// 하단 순환 바 (2026-12-05 사장님 결정, 2026-12-07 자리·상품 개편·책 자리 추가, 2026-12-10 겨울용품 → 유행템 — src/components/SiteBottomBar.tsx).
//  - 쇼핑 글 화면·관리자 화면을 뺀 모든 화면에 아래 "자리(BAR_SLOTS)"를 차례대로 돌려 띄운다 (hidesSiteBottomBar).
//  - 자리 안에 배너가 여러 개면(유행템) 그 자리 차례가 올 때마다 다음 배너 — 같은 그림만 보다 질리지 않게.
//    관리자 표는 자리 합계 + 배너별로 보여 준다 (방문자가 적어 자리 단위로 묶어야 비교가 빨리 나온다).
//  - 같은 브라우저가 화면을 열 때마다 다음 차례. 처음 온 방문자는 무작위로 시작 (src/lib/bar-rotation.ts).
//  - 노출·클릭은 날짜별 숫자만 site_bar_stats 에 (supabase/site-bar-stats.sql), 관리자 대시보드에 클릭률.
//  - 이미지: public/img (가로 640 → 화면 가로 320). 파일·클래스 이름에 ad·banner 를 쓰지 않는다 (광고 차단 필터).
//    원본 HTML 은 작업용이라 저장소에 없음 — 새로 만들 땐 같은 크기(640×200)·글자 3덩어리(작은 줄·큰 이름·버튼)로.
//  - id 는 집계 기준 — 그림·문구를 바꾸면 id 도 새로 (예전 기록과 섞이지 않게, 예전 것은 "지금은 안 씀"으로 남는다).
//  - coupang: true 면 아래에 쿠팡 파트너스 고지 문구, 링크에 rel="sponsored".
//  - 쿠팡 링크는 파트너스 딥링크 (운영 점검 '쿠팡링크:상품번호' 로 만듦). 그림 속 "로켓배송" 문구는 품절·로켓 해제면 내려야 한다.
//  - 문구는 사실로 확인된 것만 (로켓배송·990원은 2026-12-07 쿠팡 API·사주데이 홈페이지로 확인). "오늘 주문 내일 도착" 같은 단정은 쓰지 않는다.
export type RotatingBar = {
  id: string;
  label: string; // 관리자 화면에 보일 이름
  href: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  coupang: boolean;
};

export type BarSlot = {
  id: string; // 관리자 표의 자리 합계 줄 이름 (배너 id 와 겹치면 안 됨)
  label: string;
  bars: readonly RotatingBar[];
};

const coupangBar = (id: string, label: string, href: string, src: string, alt: string): RotatingBar => ({ id, label, href, src, width: 320, height: 100, alt, coupang: true });

export const BAR_SLOTS: readonly BarSlot[] = [
  {
    id: "slot_saju",
    label: "사주데이",
    bars: [
      {
        id: "saju_990",
        label: "사주데이 (990원 사주풀이)",
        // utm_* : 사주데이 쪽 방문 통계에서 eloan 하단 바로 넘어온 것 구분
        href: "https://sajuday.kr/?utm_source=eloan&utm_medium=site_bottom",
        src: "/img/bar-saju-990.webp",
        width: 320,
        height: 100,
        alt: "사주데이 — 요즘 다들 보는 990원 사주풀이. 내 사주 보기",
        coupang: false,
      },
    ],
  },
  // 2026-12-10 사장님 지시: 갤럭시 S26(s26_violet) 자리는 빼고, 배너마다 똑같은 비율(각 25%)로.
  // 자리마다 배너 1개씩 두면 모든 배너가 같은 횟수로 나온다 (테스트가 확인). 유행템 둘은 붙지 않게 책을 사이에 둔다.
  // 유행템 사진은 사진 위주(글자는 상품명 + "쿠팡에서 보기"만). 유행은 3~4개월이면 바뀌니 1~2월에 다시 고른다.
  {
    id: "slot_meringue",
    label: "유행템: 머랭롤",
    bars: [
      // 쿠팡 상품 9852967003 (생딸기 머랭롤, 11,900원 일반배송) — 연말 화제 디저트 (네이버 검색량 2주 새 +376%)
      coupangBar("trend_meringue", "딸기 머랭롤", "https://link.coupang.com/a/jmct3U3KQ8", "/img/bar-trend-meringue.webp", "딸기 머랭롤 — 쿠팡에서 보기"),
    ],
  },
  {
    id: "slot_book",
    label: "책",
    bars: [
      // 쿠팡 상품 9858390052 (잘 때도 돈 버는 파이프라인 만들기, 11,100원 — 일반배송이라 "로켓배송"은 쓰지 않는다).
      // 링크는 사장님이 준 파트너스 링크. 윗줄 문구는 표지에 적힌 책 부제 그대로 (우리가 지어낸 수익 약속이 아님).
      coupangBar("book_pipeline", "잘 때도 돈 버는 파이프라인 만들기", "https://link.coupang.com/a/jg5dcIF3G8", "/img/bar-book-pipeline.webp", "책 잘 때도 돈 버는 파이프라인 만들기 — 아무도 알려주지 않던 자동 수익의 구조. 책 소개 보기"),
    ],
  },
  {
    id: "slot_kancho",
    label: "유행템: 칸쵸",
    bars: [
      // 쿠팡 상품 9868633322 (칸쵸 초코·단팥·야채호빵 4개씩 12개, 14,500원 일반배송) — 2026-12 품절 대란
      // (네이버 검색량 2주 새 +334%). 세트 상품이라 사진은 세 봉지를 다 보여 주고 "단팥·야채 함께"를 적는다.
      coupangBar("trend_kancho", "칸쵸 초코호빵", "https://link.coupang.com/a/jme40vyCVE", "/img/bar-trend-kancho.webp", "칸쵸 초코호빵 — 단팥·야채 함께 12개, 쿠팡에서 보기"),
    ],
  },
];

// 모든 배너 (자리 순서대로 펼친 것)
export const ROTATING_BARS: readonly RotatingBar[] = BAR_SLOTS.flatMap((s) => s.bars);

// 관리자 "배너 클릭률" 표에 보일 자리 — 지금 실제로 나가는 것만 (2026-12-15 사장님 지시 "정리만 해라").
// 하단 순환 바는 켜져 있을 때만. 꺼 두거나 목록에서 뺀 배너의 지난 기록은 DB 에 그대로 있고 표에서만 숨긴다 (admin/page.tsx)
export const ADMIN_STAT_SLOTS: readonly SlotLike[] = [...(SITE_BOTTOM_BAR_ENABLED ? BAR_SLOTS : []), INLINE_BANNER_STAT_SLOT, CONTEXT_CARD_STAT_SLOT];

// 주소모음 우측 하단 "내 재물운은?" 알약(사주데이 링크) 노출 여부.
// 코드는 남겨두고 숨김. 다시 보이게 하려면 true 로.
export const SHOW_SAJUDAY_PILL = false;
