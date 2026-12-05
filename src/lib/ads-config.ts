// 사이트 광고 설정. 배너 교체·문구 수정은 이 파일만 고치면 된다.

// Google 애드센스 게시자 번호 (layout.tsx 의 광고 스크립트·확인 메타, public/ads.txt — 셋이 같아야 한다, 테스트가 확인)
export const ADSENSE_CLIENT = "ca-pub-7521397660882740";

// 쿠팡 파트너스 다이나믹 배너 (파트너스 → 링크 생성 → 다이나믹 배너 에서 발급한 값).
// 지금은 쿠팡 링크가 없는 쇼핑 글의 하단 바(ShopProductBottomBar → GenericBottomBar)에서만 쓴다
export const COUPANG_BOTTOM_BANNER = {
  id: 976950,
  trackingCode: "AF0866991",
  subId: null,
  template: "carousel",
  width: 320,
  height: 100,
} as const;

export const COUPANG_SCRIPT_SRC = "https://ads-partners.coupang.com/g.js";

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

// 하단 순환 바 (2026-12-05 사장님 결정 — src/components/SiteBottomBar.tsx).
//  - 쇼핑 글 화면·관리자 화면을 뺀 모든 화면에 아래 바들을 차례대로 돌려 띄운다 (hidesSiteBottomBar).
//  - 같은 브라우저가 화면을 열 때마다 다음 바. 처음 온 방문자는 무작위로 시작 (첫 화면만 보고 나가는 사람이 많아 첫 바에 몰리지 않게 — src/lib/bar-rotation.ts).
//  - 노출·클릭은 날짜별 숫자만 site_bar_stats 에 (supabase/site-bar-stats.sql), 관리자 대시보드에 클릭률.
//  - 이미지: public/img (가로 640 → 화면 가로 320). 파일·클래스 이름에 ad·banner 를 쓰지 않는다 (광고 차단 필터).
//  - id 는 집계 기준 — 바꾸면 그 바의 기록이 새로 시작된다. 바를 빼거나 더하려면 이 목록만 고친다.
//  - coupang: true 면 아래에 쿠팡 파트너스 고지 문구, 링크에 rel="sponsored".
//  - 쿠팡 링크는 쿠팡 파트너스 딥링크 (운영 점검 '쿠팡링크:상품번호' 로 만듦). 문구("오늘 주문, 내일 도착")는 품절·배송 지연이면 내려야 한다.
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

export const ROTATING_BARS: readonly RotatingBar[] = [
  {
    id: "sajuday",
    label: "사주데이",
    // utm_* : 사주데이 쪽 방문 통계에서 eloan 하단 바로 넘어온 것 구분
    href: "https://sajuday.kr/?utm_source=eloan&utm_medium=site_bottom",
    src: "/img/sajuday-640.webp", // 사장님이 준 2172×724 원본을 640px WebP 로
    width: 320,
    height: 107,
    alt: "사주데이 — 내 사주가 알려주는 지금, 가장 좋은 선택은? 사주풀이 바로가기",
    coupang: false,
  },
  {
    id: "galaxy_s26",
    label: "갤럭시 S26",
    href: "https://link.coupang.com/a/jeM9pUZRFQ", // 쿠팡 상품 9309948201 (갤럭시 S26 자급제)
    src: "/img/bar-galaxy-s26.webp",
    width: 320,
    height: 100,
    alt: "갤럭시 S26 — 어? 이 가격에 내일 도착? 오늘 주문, 내일 도착. 와우 할인가 보기",
    coupang: true,
  },
  {
    id: "iphone_duo",
    label: "아이폰 듀오",
    href: "https://link.coupang.com/a/jeM9p0Jir6", // 쿠팡 상품 9729252969 (아이폰 Duo 자급제)
    src: "/img/bar-iphone-duo.webp",
    width: 320,
    height: 100,
    alt: "아이폰 듀오 — 어? 내일 바로 받는다고? 오늘 주문, 내일 도착. 로켓배송 재고 확인",
    coupang: true,
  },
];

// 주소모음 우측 하단 "내 재물운은?" 알약(사주데이 링크) 노출 여부.
// 코드는 남겨두고 숨김. 다시 보이게 하려면 true 로.
export const SHOW_SAJUDAY_PILL = false;
