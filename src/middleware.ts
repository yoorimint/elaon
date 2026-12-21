// 미들웨어가 하는 일 두 가지 — 둘 다 DB·외부 호출 없이 끝난다 (edge 미들웨어 표준 API 만 사용).
//
// 1) 2026-11 에 없앤 경로(주식·코인 도구, 커뮤니티·회원가입)에 410 Gone 을 돌려준다.
//    404 보다 410 이 "영구 삭제"라는 뜻이라 검색엔진이 색인에서 더 빨리 뺀다.
//    경로 목록은 src/lib/removed-routes.mjs 한 곳에서 관리 (테스트가 matcher 와 같은지 확인한다).
//    301 로 옮긴 경로(/backtest 등)는 next.config.mjs 의 redirects() 에 있다 — 그쪽은 미들웨어보다 먼저 처리된다.
//
// 2) 검색 로봇(네이버 Yeti·구글·Bing·다음)이 페이지를 읽으러 오면 한 줄 남긴다 (2026-12-18, src/lib/crawler-visit.ts).
//    페이지가 캐시돼 있어 서버 코드가 요청마다 돌지 않으므로, 모든 요청을 보는 곳은 여기뿐이다.
//    응답은 건드리지 않는다 (캐시·머리말 그대로). 일반 방문자는 user-agent 한 번 비교하고 바로 지나간다.

import { NextResponse, type NextRequest } from "next/server";
import { crawlerVisitLine, isPrefetchRequest } from "@/lib/crawler-visit";
import { GONE_HTML, isGonePath } from "@/lib/removed-routes.mjs";

function gone() {
  return new NextResponse(GONE_HTML, {
    status: 410,
    headers: {
      "content-type": "text/html; charset=utf-8",
      // 응답이 항상 같으니 CDN·브라우저가 오래 캐시해도 된다 (로봇 재방문 때 서버까지 안 오게)
      "cache-control": "public, max-age=86400, s-maxage=31536000",
      "x-robots-tag": "noindex",
    },
  });
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (isGonePath(pathname)) return gone();

  const line = crawlerVisitLine({
    userAgent: req.headers.get("user-agent"),
    pathname,
    forwardedFor: req.headers.get("x-forwarded-for"),
    realIp: req.headers.get("x-real-ip"),
    prefetch: isPrefetchRequest(req.headers, req.nextUrl.searchParams),
  });
  if (line) console.log(line);
  return NextResponse.next();
}

// Next 는 matcher 를 빌드 때 정적으로 읽기 때문에 변수로 못 뺀다 → 여기 직접 적고,
// scripts/cache-config.test.ts 가 removed-routes.mjs 의 GONE_PREFIXES 와 같은지 검사한다.
export const config = {
  matcher: [
    "/stock/:path*",
    "/r/:path*",
    "/paper-trade/:path*",
    "/signals/:path*",
    "/watchlist/:path*",
    "/ranking/:path*",
    "/glossary/:path*",
    "/quiz/:path*",
    "/api/yahoo/:path*",
    "/api/upbit/:path*",
    "/api/okx/:path*",
    "/api/dart/:path*",
    "/api/signals/:path*",
    "/api/stock-resolve/:path*",
    "/api/admin/board-scan/:path*",
    "/api/admin/popular-scan/:path*",
    "/community/:path*",
    "/signup/:path*",
    // 로봇 방문 기록용: 페이지와 robots.txt·sitemap.xml·rss.xml. 빌드 파일·API·그림은 뺀다 (요청이 많고 색인과 상관없음)
    "/((?!_next/|api/|img/|.*\\.(?:png|ico|jpg|jpeg|webp|svg|gif|css|js|map|woff2)$).*)",
  ],
};
