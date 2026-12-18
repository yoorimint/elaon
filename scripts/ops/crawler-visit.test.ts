// 검색 로봇 방문 기록 회귀 테스트 (2026-12-18: 네이버가 쇼핑·생활글을 색인하지 않는데 로봇이 오는지 알 길이 없었음)
//  - 검색 로봇만 한 줄 남기고 사람(앱 안 브라우저 포함)은 남기지 않는다
//  - 줄 모양은 서버 점검 스크립트(scripts/server/crawler-access-check.sh)가 읽는 모양과 같아야 한다
//  - 없앤 경로 판별(isGonePath)이 /rss.xml 같은 살아 있는 주소를 410 으로 만들지 않는다
//  실행: npm run test:shop (이 파일만: npx tsx --tsconfig tsconfig.json scripts/ops/crawler-visit.test.ts)

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CRAWLER_LOG_MARK, clientIp, crawlerName, crawlerVisitLine } from "../../src/lib/crawler-visit";
import { GONE_PREFIXES, isGonePath } from "../../src/lib/removed-routes.mjs";

const ROOT = join(__dirname, "..", "..");
let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

const YETI = "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)";
const YETI_MOBILE =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 (compatible; Yeti/1.1; +https://naver.me/spd)";
const GOOGLEBOT =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const BINGBOT = "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0 Safari/537.36";
const DAUM = "Mozilla/5.0 (compatible; Daum/4.1; +http://cs.daum.net/faq/15/4118.html?faqId=28966)";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const NAVER_APP = `${IPHONE.replace(" Safari/604.1", "")} NAVER(inapp; search; 2000; 12.10.3; 15PRO)`;
const DAUM_APP = `${IPHONE} DaumApps/7.5.0 DaumDevice/mobile`;

test("검색 로봇 이름: 네이버(PC·모바일)·구글·Bing·다음", () => {
  assert.equal(crawlerName(YETI), "naver");
  assert.equal(crawlerName(YETI_MOBILE), "naver");
  assert.equal(crawlerName(GOOGLEBOT), "google");
  assert.equal(crawlerName(BINGBOT), "bing");
  assert.equal(crawlerName(DAUM), "daum");
});

test("사람은 남기지 않는다 (일반 브라우저, 네이버앱·다음앱 안 브라우저, 빈 값)", () => {
  for (const ua of [IPHONE, NAVER_APP, DAUM_APP, "", null, undefined]) {
    assert.equal(crawlerName(ua), null, String(ua));
    assert.equal(crawlerVisitLine({ userAgent: ua, pathname: "/shop" }), null, String(ua));
  }
});

test("기록 줄: 표시 · 검색엔진 · 경로 · IP 네 낱말", () => {
  const line = crawlerVisitLine({ userAgent: YETI, pathname: "/info/20261203-0d9154", forwardedFor: "110.93.150.10, 10.0.0.1" });
  assert.equal(line, `${CRAWLER_LOG_MARK} naver /info/20261203-0d9154 110.93.150.10`);
  assert.equal(line!.split(" ").length, 4);
});

test("경로에 빈칸·줄바꿈이 있어도 한 낱말, 너무 길면 자른다", () => {
  const line = crawlerVisitLine({ userAgent: YETI, pathname: "/picks/a b\nc" })!;
  assert.equal(line.split(" ").length, 4);
  assert.ok(!line.includes("\n"));
  const long = crawlerVisitLine({ userAgent: YETI, pathname: "/" + "x".repeat(500) })!;
  assert.ok(long.split(" ")[2].length <= 200);
});

test("IP: 넘겨받은 값이 없거나 IP 모양이 아니면 '-' (기록 줄에 엉뚱한 글자가 못 들어감)", () => {
  assert.equal(clientIp(null, null), "-");
  assert.equal(clientIp("", "125.209.235.1"), "125.209.235.1");
  assert.equal(clientIp("2001:db8::1", null), "2001:db8::1");
  assert.equal(clientIp("1.2.3.4 crawler-visit naver /fake", null), "-");
  // nginx 가 x-forwarded-for 를 안 넘기면 Next 가 127.0.0.1 로 채운다 → x-real-ip, 그것도 없으면 '-'
  assert.equal(clientIp("127.0.0.1", "66.249.66.1"), "66.249.66.1");
  assert.equal(clientIp("127.0.0.1", null), "-");
  assert.equal(clientIp("::1", ""), "-");
});

test("없앤 경로 판별: 앞부분이 같은 살아 있는 주소는 410 이 아니다", () => {
  for (const p of GONE_PREFIXES) {
    assert.equal(isGonePath(p), true, p);
    assert.equal(isGonePath(`${p}/abc`), true, p);
  }
  for (const p of ["/", "/rss.xml", "/robots.txt", "/sitemap.xml", "/shop", "/shop/rss.xml", "/info/abc", "/picks/ai/chatgpt", "/blog", "/api/shop/notion-sync"]) {
    assert.equal(isGonePath(p), false, p);
  }
});

test("미들웨어가 로봇 줄을 남기고, 페이지 응답은 건드리지 않는다", () => {
  const mw = readFileSync(join(ROOT, "src", "middleware.ts"), "utf8");
  assert.match(mw, /crawlerVisitLine\(/);
  assert.match(mw, /return NextResponse\.next\(\);/);
  // 페이지용 matcher: 빌드 파일·API·그림은 빼고 robots.txt·sitemap.xml·rss.xml 은 포함
  const pages = mw.match(/"(\/\(\(\?!.*)",/)?.[1].replace(/\\\\/g, "\\");
  assert.ok(pages, "페이지용 matcher 가 있어야 함");
  const re = new RegExp(`^${pages}$`);
  for (const p of ["/", "/shop", "/info/abc", "/picks/ai/chatgpt", "/robots.txt", "/sitemap.xml", "/rss.xml", "/shop/rss.xml"]) assert.ok(re.test(p), p);
  for (const p of ["/_next/static/chunks/a.js", "/api/shop/revalidate", "/img/picks/a.png", "/favicon.ico", "/icon.png"]) assert.ok(!re.test(p), p);
});

test("서버 점검 스크립트가 같은 표시로 줄을 찾는다", () => {
  const sh = readFileSync(join(ROOT, "scripts", "server", "crawler-access-check.sh"), "utf8");
  assert.match(sh, new RegExp(`MARK="${CRAWLER_LOG_MARK}"`));
});

console.log(`\ncrawler-visit: ${passed}개 통과`);
