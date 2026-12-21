// 서버 CPU·사이트 구조 회귀 테스트 — 공개 화면이 다시 "요청마다 서버에서 그리기(ƒ Dynamic)"로 돌아가지 않게 막는다.
// 배경: 2026-11 Vercel Hobby Active CPU 월 4시간 한도를 넘어 사이트 전체가 멈췄다.
//  주원인 = 검색·SNS 로봇이 부르는 동적 경로(/stock/[slug] 와 OG 이미지 등)가 매 요청 서버 렌더링.
//  → 사장님 결정으로 주식·코인 도구를 통째로 없앴다 (아래 "제거한 주식·코인 도구" 테스트들이 되살아나지 않게 막음).
// 실행: npm run test:shop (외부 호출 없음). 고친 문제마다 여기에 테스트를 하나씩 추가한다.

import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { requestShopRevalidate, verifyRevalidate } from "@/lib/revalidate-signature";
import { GONE_PREFIXES, MOVED } from "@/lib/removed-routes.mjs";
import { LIST_PAGE_SIZE, pageHref, pageRange, pageWindow, parsePageNumber, totalPages } from "@/lib/pagination";
import { indexNowLine, postPathsToPing } from "@/lib/indexnow";
import { POST_SECTIONS } from "@/lib/post-section";
import { pickNeighborPosts, showsRelatedPosts } from "@/lib/shop-posts-public";
import { PICKS_POST_LINK_GROUPS, pickPostLinks, picksPageIndex, picksPagePaths } from "@/lib/post-links";
import { revalidateTargets } from "@/lib/shop-revalidate";

const ROOT = join(__dirname, "..");
const APP = join(ROOT, "src", "app");

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const rel = (p: string) => relative(ROOT, p);
const read = (p: string) => readFileSync(p, "utf8");
// 관리자·API 는 원래 동적 (로그인·POST) — 검사 대상 아님
const isPublic = (p: string) => !/[\\/]app[\\/](api|admin)[\\/]/.test(p);
const files = walk(APP).filter((p) => /\.(ts|tsx)$/.test(p));
const routeFiles = files.filter((p) => isPublic(p) && /[\\/](page|opengraph-image|twitter-image)\.tsx$/.test(p));

(async () => {
  await test("공개 화면·OG 이미지에 force-dynamic 없음", () => {
    const bad = files.filter((p) => isPublic(p) && /dynamic\s*=\s*["']force-dynamic["']/.test(read(p)));
    assert.deepEqual(bad.map(rel), []);
  });

  await test("동적 경로([slug] 등) 화면·OG 이미지는 generateStaticParams 가 있어 ISR 로 캐시된다 (파일 또는 같은 폴더 layout)", () => {
    // generateStaticParams 가 없으면 Next 14 는 동적 경로를 ƒ(요청마다 서버 렌더링)로 만든다.
    // 빈 배열을 돌려주면 빌드 때는 안 만들고 첫 요청 때 만들어 캐시한다.
    const missing = routeFiles
      .filter((p) => /\[[^\]]+\]/.test(rel(p)))
      .filter((p) => {
        const layout = join(dirname(p), "layout.tsx");
        const has = (f: string) => existsSync(f) && /export (async )?function generateStaticParams/.test(read(f));
        return !has(p) && !has(layout);
      });
    assert.deepEqual(missing.map(rel), []);
  });

  await test("서버 화면은 cookies()·headers()·searchParams 를 쓰지 않는다 (쓰면 요청마다 서버 렌더링)", () => {
    const bad = routeFiles.filter((p) => {
      const s = read(p);
      if (/^\s*["']use client["']/.test(s)) return false; // 클라이언트 화면은 브라우저에서 읽음
      return /\bcookies\(\)|\bheaders\(\)|\bsearchParams\b/.test(s);
    });
    assert.deepEqual(bad.map(rel), []);
  });

  await test("공개 화면 revalidate 는 10분 이상 (짧으면 방문마다 거의 매번 다시 그림)", () => {
    const short = files
      .filter(isPublic)
      .map((p) => ({ p, m: /export const revalidate\s*=\s*(\d+)/.exec(read(p)) }))
      .filter((x) => x.m && Number(x.m[1]) < 600)
      .map((x) => `${rel(x.p)} (${x.m![1]})`);
    assert.deepEqual(short, []);
  });

  await test("/shop/[slug]: 초안은 서버에서 캐시 끄지 않고(noStore 금지) 브라우저가 불러온다", () => {
    // ISR 화면에서 noStore()/no-store 를 부르면 Next 14 는 'Page changed from static to dynamic' 오류(500)를 낸다
    const s = read(join(APP, "shop", "[slug]", "page.tsx"));
    assert.ok(!/noStore|no-store/.test(s));
  });

  // 2026-12-18: 없는 글 주소(/info/아무글자)가 200 으로 답해, 검색엔진에 "없는 페이지도 있다고 하는 사이트"로 보였다
  await test("공개 글이 아닌 주소는 404 로 답하고, 그 404 화면이 초안 미리보기를 불러온다 (쇼핑·생활정보·블로그)", () => {
    assert.match(read(join(APP, "shop", "[slug]", "page.tsx")), /if \(!post\) notFound\(\);/);
    assert.match(read(join(ROOT, "src", "components", "SectionPostPage.tsx")), /if \(!post\) notFound\(\);/);
    for (const s of POST_SECTIONS) {
      assert.match(read(join(APP, s, "[slug]", "not-found.tsx")), new RegExp(`<PostNotFound section="${s}" />`), s);
    }
    const nf = read(join(ROOT, "src", "components", "PostNotFound.tsx"));
    assert.match(nf, /^"use client";/);
    assert.match(nf, /<ShopDraftPreview slug=\{slug\} section=\{section\} \/>/);
  });

  // 2026-12-18: 생활글 본문에 다른 글로 가는 링크가 0개라, 네이버 로봇이 목록까지만 오고 글은 읽지 않았다
  await test("함께 보면 좋은 글: 생활정보는 발행 순서로 가까운 글 (같은 카테고리 먼저), 자기 섹션 주소로 연결", () => {
    const row = (slug: string, category: string | null) => ({ slug, title: slug, products: [], category });
    // 최신순: a(청소) b(요리) c(청소) d(청소) e(요리) f(청소) g(청소)
    const all = [row("a", "청소"), row("b", "요리"), row("c", "청소"), row("d", "청소"), row("e", "요리"), row("f", "청소"), row("g", "청소")];
    const pick = (slug: string, category: string | undefined, n = 4) => pickNeighborPosts(all, slug, category, n).map((p) => p.slug);
    // 같은 카테고리에서 가까운 순 (자기 자신 제외)
    assert.deepEqual(pick("d", "청소"), ["c", "f", "a", "g"]);
    // 같은 카테고리가 모자라면 다른 카테고리의 가까운 글로 채운다
    assert.deepEqual(pick("b", "요리"), ["e", "a", "c", "d"]);
    // 카테고리가 없으면 그냥 가까운 글
    assert.deepEqual(pick("d", undefined, 2), ["c", "e"]);
    // 목록에 없는 글(초안 미리보기)은 최신 글 쪽에서
    assert.deepEqual(pick("zzz", "요리", 2), ["b", "e"]);
    // 가장 오래된 글도 링크를 받는다 — 최신 글만 고르던 방식이면 g 는 어디에도 안 나온다
    const linked = new Set(all.flatMap((p) => pick(p.slug, p.category ?? undefined)));
    assert.deepEqual([...linked].sort(), all.map((p) => p.slug).sort());
    assert.deepEqual([showsRelatedPosts("shop"), showsRelatedPosts("info"), showsRelatedPosts("blog")], [true, true, false]);
    // 화면: 글 화면이 관련 글을 받아 넘기고, 링크는 그 섹션 주소
    assert.match(read(join(ROOT, "src", "components", "SectionPostPage.tsx")), /listRelatedPosts\(postCategory\(post\), post\.slug, 4, section\)/);
    assert.match(read(join(ROOT, "src", "components", "ShopPostParts.tsx")), /href=\{sectionPostPath\(section, r\.slug\)\}/);
    assert.match(read(join(ROOT, "src", "components", "ShopManualArticle.tsx")), /<RelatedPosts related=\{related\} section=\{section\} \/>/);
  });

  await test("스크립트 화면 갱신 요청: 서명 헤더로 보내고, 실패해도 던지지 않고 한 줄로 알린다", async () => {
    const seen: { url: string; sig: string; body: string }[] = [];
    const ok = (async (url: string, init: RequestInit) => {
      seen.push({ url, sig: (init.headers as Record<string, string>)["x-shop-signature"], body: String(init.body) });
      return { ok: true, status: 200 } as Response;
    }) as unknown as typeof fetch;
    const line = await requestShopRevalidate("key", ["a-b"], { siteUrl: "https://x.test", fetchImpl: ok });
    assert.equal(line, "화면 갱신 요청: 완료");
    assert.equal(seen[0].url, "https://x.test/api/shop/revalidate");
    assert.ok(verifyRevalidate("key", ["a-b"], seen[0].sig));
    assert.deepEqual(JSON.parse(seen[0].body), { slugs: ["a-b"] });

    const down = (async () => {
      throw new Error("network");
    }) as unknown as typeof fetch;
    assert.match(await requestShopRevalidate("key", ["a"], { fetchImpl: down }), /^화면 갱신 요청: 실패/);
    assert.equal(await requestShopRevalidate("key", [], { fetchImpl: down }), "화면 갱신 요청: 바뀐 글 없음");
  });

  await test("글을 공개·삭제하는 스크립트는 화면 갱신을 요청한다 (글 화면 하루·목록 1시간 캐시)", () => {
    for (const f of ["generate-post.ts", "maintain.ts", "notion-sync.ts"]) {
      assert.match(read(join(ROOT, "scripts", "shop", f)), /requestShopRevalidate\(/, f);
    }
  });

  await test("revalidateSection 은 홈(/)도 새로 만든다 (홈에 최신 쇼핑 글·생활글이 있음)", () => {
    // 홈에 글 묶음이 있는 섹션은 발행 때 홈도 새로 만든다 (2026-12-18 홈에 생활글 추가)
    const home = read(join(APP, "page.tsx"));
    for (const s of ["shop", "info"] as const) {
      assert.match(home, new RegExp(`section: "${s}"`), `홈에 ${s} 글 묶음`);
      assert.ok(revalidateTargets(s, []).paths.includes("/"), `${s} 발행 때 홈 갱신`);
    }
    assert.match(home, /href=\{sectionPostPath\(g\.section, p\.slug\)\}/);
    // 카테고리 칸 맨 앞에 글 섹션 카드(쇼핑정보·생활정보) — 글 수는 손으로 적지 않고 DB 에서 센다
    assert.match(home, /cardTitle: "쇼핑정보"/);
    assert.match(home, /cardTitle: "생활정보"/);
    assert.match(home, /listPostLinkPool\(g\.section\)\.then\(\(all\) => all\.length/);
  });

  // 2026-12-18: 네이버 로봇은 주소모음만 돌고 쇼핑·생활글은 한 편도 읽지 않았다 — 주소모음에서 글로 가는 링크가 쇼핑 분류
  // 한 곳(최신 5편)뿐이고 생활글 링크는 어디에도 없었다 → 주소모음 모든 페이지에 글 링크, 모든 글이 어딘가에서 링크를 받게
  await test("주소모음 모든 페이지 종류에 글 링크(PicksPostLinks)가 자기 주소로 걸려 있다", () => {
    const pages: [string[], RegExp][] = [
      [["picks", "page.tsx"], /<PicksPostLinks path="\/picks" \/>/],
      [["picks", "[slug]", "page.tsx"], /<PicksPostLinks path=\{`\/picks\/\$\{params\.slug\}`\} \/>/],
      [["picks", "[slug]", "[hub]", "page.tsx"], /<PicksPostLinks path=\{`\/picks\/\$\{params\.slug\}\/\$\{params\.hub\}`\} \/>/],
      [["picks", "vs", "page.tsx"], /<PicksPostLinks path="\/picks\/vs" \/>/],
      [["picks", "vs", "[slug]", "page.tsx"], /<PicksPostLinks path=\{`\/picks\/vs\/\$\{params\.slug\}`\} \/>/],
      [["picks", "checklist", "page.tsx"], /<PicksPostLinks path="\/picks\/checklist" \/>/],
      [["picks", "checklist", "[slug]", "page.tsx"], /<PicksPostLinks path=\{`\/picks\/checklist\/\$\{params\.slug\}`\} \/>/],
    ];
    for (const [parts, re] of pages) {
      const src = read(join(APP, ...parts));
      assert.match(src, re, parts.join("/"));
      // 글 목록이 DB 에서 오므로 하루마다 새로 만든다 (캐시가 끝없이 가면 내린 글 링크가 남는다)
      assert.match(src, /export const revalidate = 86400;/, `${parts.join("/")} 하루 캐시`);
    }
  });

  await test("글 링크 나누기: 주소모음 페이지마다 다른 글, 모든 글이 어딘가에서 링크를 받는다", () => {
    const paths = picksPagePaths();
    assert.equal(new Set(paths).size, paths.length, "주소가 겹치면 순번이 어긋난다");
    assert.ok(paths.length > 200, `주소모음 페이지 ${paths.length}개`);
    for (const g of PICKS_POST_LINK_GROUPS) {
      // 지금 글 수(쇼핑 40·생활 62)부터, 페이지 수 × 편수까지 늘어도 빠지는 글이 없다
      for (const total of [1, 2, g.count, 40, 62, 101, 300, paths.length * g.count]) {
        const posts = Array.from({ length: total }, (_, i) => `post-${i}`);
        const linked = new Set(paths.flatMap((p) => pickPostLinks(posts, picksPageIndex(p), g.count)));
        assert.equal(linked.size, total, `${g.section} 글 ${total}편 중 링크 없는 글 ${total - linked.size}편`);
      }
    }
    // 한 페이지 안에서 같은 글이 두 번 나오지 않고, 이웃 페이지는 서로 다른 글
    const posts = Array.from({ length: 62 }, (_, i) => `post-${i}`);
    const a = pickPostLinks(posts, 5, 3);
    const b = pickPostLinks(posts, 6, 3);
    assert.equal(new Set(a).size, 3);
    assert.deepEqual(a.filter((x) => b.includes(x)), []);
    // 새 글이 늘어도(뒤에 붙음) 앞쪽 페이지의 링크는 그대로
    assert.deepEqual(pickPostLinks([...posts, "new"], 5, 3), a);
    // 글이 편수보다 적으면 있는 만큼, 없으면 빈 목록 (그 묶음은 화면에 안 보인다)
    assert.deepEqual(pickPostLinks(["x", "y"], 9, 3), ["x", "y"]);
    assert.deepEqual(pickPostLinks([], 9, 3), []);
    // 목록에 없는 주소도 첫 묶음은 보인다
    assert.equal(picksPageIndex("/picks/zzz-none"), 0);
  });

  // ─── 제거한 주식·코인 도구 (2026-11) ───────────────────────────────
  await test("제거한 주식·코인 화면·API 가 app/ 에 되살아나지 않는다", () => {
    const back = [...GONE_PREFIXES, ...MOVED.map((m) => m.source)].filter((p) => existsSync(join(APP, ...p.split("/").filter(Boolean))));
    assert.deepEqual(back, []);
  });

  await test("410 미들웨어 matcher = GONE_PREFIXES (한쪽만 고치면 깨짐)", () => {
    const mw = read(join(ROOT, "src", "middleware.ts"));
    const matcher = [...mw.matchAll(/"(\/[^"]*):path\*"/g)].map((m) => m[1].replace(/\/$/, ""));
    assert.deepEqual(matcher, [...GONE_PREFIXES]);
    assert.match(mw, /status: 410/);
    // matcher 는 꼭 둔다 — 없으면 빌드 파일·API·그림 요청에도 실행된다 (페이지용 matcher 는 scripts/ops/crawler-visit.test.ts 가 검사)
    assert.match(mw, /export const config = \{\s*matcher:/);
  });

  await test("301 리다이렉트: next.config 가 MOVED 를 statusCode 301 로 쓴다", async () => {
    const cfg = (await import(join(ROOT, "next.config.mjs"))).default;
    const r = await cfg.redirects();
    assert.deepEqual(
      r,
      MOVED.map((m) => ({ source: m.source, destination: m.destination, statusCode: 301 })),
    );
    for (const m of MOVED) assert.ok(!GONE_PREFIXES.some((g) => m.source === g || m.source.startsWith(g + "/")), m.source);
  });

  // 생활정보(/info, 2026-11-17~)·블로그(/blog, 2026-11-30~): shop_posts 를 쇼핑과 같이 써서 slug 가 같은 공간 — 다른 섹션 글이 열리면 안 된다
  await test("쇼핑·생활정보·블로그 글 화면은 자기 섹션 글만 연다 (다른 섹션 글이면 notFound), 메뉴·사이트맵·RSS 에 모든 섹션", () => {
    const shop = read(join(APP, "shop", "[slug]", "page.tsx"));
    assert.match(shop, /lookupPublishedPost\([^,]+, "shop"\)/);
    assert.match(shop, /otherSection[^\n]*\)\s*notFound\(\)/);
    // 생활정보·블로그 글 화면은 공용 컴포넌트가 섹션을 받아 확인한다 — 라우트는 자기 섹션 이름을 넘긴다
    const shared = read(join(ROOT, "src", "components", "SectionPostPage.tsx"));
    assert.match(shared, /lookupPublishedPost\(slug, section\)/);
    assert.match(shared, /otherSection[^\n]*\)\)\s*notFound\(\)/);
    for (const s of ["info", "blog"]) {
      const route = read(join(APP, s, "[slug]", "page.tsx"));
      assert.match(route, new RegExp(`<SectionPostPage slug=\\{params\\.slug\\} section="${s}" />`), s);
      assert.match(route, new RegExp(`sectionPostMetadata\\(params\\.slug, "${s}"\\)`), s);
    }
    const header = read(join(ROOT, "src", "components", "Header.tsx"));
    assert.match(header, /href: "\/info", label: "생활정보"/);
    assert.match(header, /href: "\/blog", label: "블로그"/);
    assert.deepEqual([...POST_SECTIONS], ["shop", "info", "blog"]);
    // 사이트맵·RSS 는 섹션 목록(POST_SECTIONS)을 돌아 섹션마다 따로 조회한다 (새 섹션이 저절로 들어감)
    assert.match(read(join(APP, "sitemap.ts")), /POST_SECTIONS\.map\(sectionRoutes\)/);
    // 2026-11-18: 사이트맵이 빌드 때 한 번만 만들어져 새 글이 빠지던 문제 — 시간 기준 갱신(1시간)을 꼭 둔다
    assert.match(read(join(APP, "sitemap.ts")), /^export const revalidate = 3600;$/m);
    assert.match(read(join(APP, "rss.xml", "route.ts")), /POST_SECTIONS\.map\(postsOf\)/);
    // 쇼핑 전용 RSS(/shop/rss.xml)는 쇼핑 글만 (기본 섹션 = 쇼핑)
    assert.ok(!/"blog"|"info"/.test(read(join(APP, "shop", "rss.xml", "route.ts"))));
  });

  // 블로그 화면 (2026-11-30): 목록·N페이지·글 화면 모두 ISR, 발행 때 다시 만들 목록
  await test("블로그: /blog·/blog/page/[n]·/blog/[slug] 가 ISR 로 캐시되고, 발행 때 /blog·N페이지·글 화면·RSS·사이트맵을 다시 만든다", () => {
    const list = read(join(APP, "blog", "page.tsx"));
    assert.match(list, /export const revalidate = 3600;/);
    assert.match(list, /<SectionListPage section="blog" page=\{1\} \/>/);
    const post = read(join(APP, "blog", "[slug]", "page.tsx"));
    assert.match(post, /export const revalidate = 86400;/);
    assert.match(post, /export function generateStaticParams/);
    assert.ok(!/searchParams|cookies\(\)|headers\(\)/.test(post));
    assert.deepEqual(revalidateTargets("blog", ["a-b", "../bad"]), {
      paths: ["/blog", "/blog/a-b", "/rss.xml", "/sitemap.xml"],
      routes: ["/blog/page/[n]"],
    });
    // 블로그 글이 바뀌어도 쇼핑·생활정보 화면은 그대로, 쇼핑 글이 바뀌어도 블로그 글 화면은 그대로 (블로그는 쇼핑 글 바가 없음)
    assert.ok(!revalidateTargets("shop", []).routes.some((r) => r.startsWith("/blog")));
    // 생활글이 바뀌면 생활글 화면 전체를 다시 만든다 (함께 보면 좋은 글이 이웃 글을 고르므로)
    assert.deepEqual(revalidateTargets("info", ["x"]), { paths: ["/", "/info", "/info/x", "/rss.xml", "/sitemap.xml"], routes: ["/info/[slug]", "/info/page/[n]"] });
    assert.deepEqual(revalidateTargets("shop", ["x"]).paths, ["/", "/shop", "/shop/rss.xml", "/shop/x", "/rss.xml", "/sitemap.xml"]);
    // 관리자 버튼·스크립트의 화면 갱신 요청도 블로그 섹션을 받는다 (모르는 값은 쇼핑)
    assert.match(read(join(APP, "api", "shop", "revalidate", "route.ts")), /revalidateSection\(parsePostSection\(body\.section\) \?\? "shop", slugs\)/);
  });

  await test("스크립트 화면 갱신 요청: 블로그 글이면 section blog 를 같이 보낸다 (쇼핑이면 예전 본문 그대로)", async () => {
    const bodies: string[] = [];
    const ok = (async (_url: string, init: RequestInit) => {
      bodies.push(String(init.body));
      return { ok: true, status: 200 } as Response;
    }) as unknown as typeof fetch;
    await requestShopRevalidate("key", ["a"], { fetchImpl: ok, section: "blog" });
    await requestShopRevalidate("key", ["a"], { fetchImpl: ok });
    assert.deepEqual(bodies.map((b) => JSON.parse(b)), [{ slugs: ["a"], section: "blog" }, { slugs: ["a"] }]);
    for (const f of ["notion-sync.ts", "maintain.ts"]) {
      assert.match(read(join(ROOT, "scripts", "shop", f)), /section === "shop" \? \{\} : \{ section \}/, f);
    }
  });

  await test("헤더 메뉴·사이트맵·RSS·홈에 제거한 경로 링크가 없다", () => {
    const removed = [...GONE_PREFIXES, ...MOVED.map((m) => m.source)];
    const targets = [
      "src/components/Header.tsx",
      "src/components/AdminNav.tsx",
      "src/app/sitemap.ts",
      "src/app/rss.xml/route.ts",
      "src/app/page.tsx",
      "src/app/layout.tsx",
      "src/app/me/page.tsx",
      "src/app/login/page.tsx",
      "src/app/suggest/page.tsx",
    ];
    const bad: string[] = [];
    for (const t of targets) {
      const s = read(join(ROOT, t));
      for (const p of removed) if (new RegExp(`["'\\x60]${p.replace(/\//g, "\\/")}(["'\\x60/?]|\\$\\{)`).test(s) || s.includes(`}${p}/`)) bad.push(`${t}: ${p}`);
    }
    assert.deepEqual(bad, []);
  });

  await test("주소모음 데이터에 사이트 내부 링크(제거한 도구)가 없다", () => {
    const s = read(join(ROOT, "src", "lib", "picks.ts"));
    assert.ok(!/url: "\/(backtest|stock|r|paper-trade|signals|ranking|glossary|quiz|watchlist)\b/.test(s));
    assert.ok(!s.includes('hubSlug: "eloan-backtest"'));
  });

  await test("주소모음 데이터에 없어진 eloan 자체 기능(백테스트·시세 조회) 언급이 없다", () => {
    // 2026-11 주식·코인 도구 제거 후에도 "eloan 백테스트 활용 가능" 같은 문장이 50여 곳 남아 있었다.
    // 다른 사이트의 백테스트 기능 설명은 괜찮고, 한 문장 안에 eloan(본 사이트)과 그 기능이 같이 나오면 안 된다.
    const s = read(join(ROOT, "src", "lib", "picks.ts"));
    const bad = s
      .split(/[."\n]/)
      .filter((x) => /eloan|본 사이트/.test(x) && /백테스트|시세 조회|빌트인 전략|모의투자/.test(x))
      .map((x) => x.trim().slice(0, 80));
    assert.deepEqual(bad, []);
  });

  // ─── 제거한 커뮤니티·회원가입 (2026-11, 사람이 쓴 글·댓글 0개) ─────────────
  await test("커뮤니티 코드(src/lib/community.ts·신고 관리)가 되살아나지 않는다", () => {
    assert.ok(!existsSync(join(ROOT, "src", "lib", "community.ts")), "src/lib/community.ts");
    assert.ok(!existsSync(join(APP, "admin", "reports")), "app/admin/reports");
    for (const p of ["/community", "/signup"]) assert.ok(GONE_PREFIXES.includes(p), `${p} 가 410 목록에 없음`);
    const srcFiles = walk(join(ROOT, "src")).filter((p) => /\.(ts|tsx|mjs)$/.test(p));
    const importers = srcFiles.filter((p) => /from ["'](@\/lib\/|\.\/)community["']/.test(read(p))).map(rel);
    assert.deepEqual(importers, []);
  });

  await test("헤더·로그인 화면에 회원가입 버튼이 없다", () => {
    for (const f of ["src/components/Header.tsx", "src/app/login/page.tsx"]) {
      assert.ok(!/href=["'{`]*\/signup/.test(read(join(ROOT, f))), f);
    }
  });

  await test("주식·코인 데이터 자동 갱신·스캔 워크플로가 없다 (데이터 커밋 push → 배포 → 캐시 초기화)", () => {
    for (const wf of ["update-dart-corps.yml", "board-scan.yml", "bot-post.yml", "social-bot.yml", "social-content-scan.yml"]) {
      assert.ok(!existsSync(join(ROOT, ".github", "workflows", wf)), wf);
    }
    assert.ok(!/build-corp-codes/.test(read(join(ROOT, "package.json"))), "build 스크립트에 DART 데이터 생성 단계");
  });

  // 2026-11-16: iwinv 이전 뒤 Supabase pg_cron 의 매시 요청이 사이트에 안 와서 13시 발행이 빠졌다 → 서버 crontab 으로 옮김
  await test("배포가 서버 매시 노션 동기화(crontab)와 그 비밀값을 설치한다", () => {
    const script = join(ROOT, "scripts", "server", "notion-cron.sh");
    assert.ok(existsSync(script), "scripts/server/notion-cron.sh 없음");
    assert.ok((statSync(script).mode & 0o111) !== 0, "notion-cron.sh 실행 권한 없음");
    const sh = read(script);
    assert.ok(/127\.0\.0\.1:3100\/api\/shop\/notion-sync/.test(sh), "서버 안 주소로 부르지 않음");
    assert.ok(/curl[^\n]*-K -/.test(sh), "비밀값을 명령줄 인자로 넘김 (ps 로 보임)");
    const deploy = read(join(ROOT, ".github", "workflows", "deploy.yml"));
    assert.ok(/cp scripts\/server\/notion-cron\.sh [^\n]*deploy\/ops\//.test(deploy), "배포 묶음에 스크립트 안 넣음");
    assert.ok(deploy.includes('echo "NOTION_CRON_SECRET=${CRON_SECRET}"'), ".env 에 NOTION_CRON_SECRET 안 적음");
    assert.ok(/grep -v (-e )?'eloan-notion-cron'.*\| crontab -/.test(deploy), "crontab 을 한 줄로 유지하며 설치하지 않음");
    assert.ok(/'2 \* \* \* \* \$DEPLOY_DIR\/ops\/notion-cron\.sh # eloan-notion-cron'/.test(deploy), "매시 2분 예약 줄 없음");
  });

  // 12/18: 네이버에 글 페이지가 0/101 — 새 글만 알리고 결과를 버리던 것을, 고친 글도 알리고 결과를 예약 기록에 남기게
  await test("검색엔진 알림(IndexNow): 새 글 + 고친 글(중복 없이), 새 글이 있을 때만 목록 페이지, 결과는 한 줄", () => {
    assert.deepEqual(postPathsToPing("/info", ["a"], ["a", "b"]), ["/info/a", "/info/b", "/info"]);
    assert.deepEqual(postPathsToPing("/shop", [], ["c"]), ["/shop/c"], "고친 글만 있으면 목록 페이지는 빼고");
    assert.deepEqual(postPathsToPing("/blog", [], []), []);
    assert.equal(
      indexNowLine([{ endpoint: "https://searchadvisor.naver.com/indexnow", status: 200 }, { endpoint: "https://api.indexnow.org/IndexNow", status: 202 }]),
      "네이버 200 · indexnow.org 202",
    );
    const route = read(join(ROOT, "src", "app", "api", "shop", "notion-sync", "route.ts"));
    assert.match(route, /postPathsToPing\(SECTION_META\[section\]\.path, newlyPublished, changedSlugs\)/);
    assert.match(route, /indexnow: indexnow\.join/, "응답에 알림 결과");
  });

  await test("노션 예약 스크립트: 응답의 알림 결과를 기록 줄에 붙이고, 없으면 예전 그대로", async () => {
    const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { execFile } = await import("node:child_process");
    const http = await import("node:http");
    const dir = mkdtempSync(join(tmpdir(), "notion-cron-"));
    let reply: Record<string, unknown> = { ok: true, indexnow: "info 2개 → 네이버 200 · indexnow.org 202" };
    const server = http.createServer((_req, res) => {
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify(reply));
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    const port = (server.address() as { port: number }).port;
    const env = {
      ...process.env,
      ELOAN_APP_DIR: dir,
      ELOAN_CRON_LOG: join(dir, "cron.log"),
      ELOAN_SYNC_URL: `http://127.0.0.1:${port}/api/shop/notion-sync`,
      ELOAN_TRAFFIC_LOG: join(dir, "traffic.log"),
      ELOAN_PROC_NET_DEV: join(dir, "no-such-file"),
    };
    const run = () => new Promise<void>((resolve) => execFile("bash", [join(ROOT, "scripts", "server", "notion-cron.sh")], { env }, () => resolve()));
    try {
      writeFileSync(join(dir, ".env"), "NOTION_CRON_SECRET=test-secret\n");
      await run();
      reply = { ok: true, indexnow: "" };
      await run();
      const lines = read(env.ELOAN_CRON_LOG).trim().split("\n");
      assert.match(lines[0], /200 [0-9.]+s 알림: info 2개 → 네이버 200 · indexnow\.org 202$/);
      assert.match(lines[1], /200 [0-9.]+s$/, "알림이 없으면 예전 모양 그대로");
      assert.ok(!lines.join("").includes("test-secret"), "기록에 비밀값 없음");
    } finally {
      server.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // 12/21: 목록 메타에 openGraph 가 없어 layout 의 홈 주소를 물려받았다 (/shop·/info·/blog 의 og:url 이 홈)
  await test("글 목록 페이지: og:url·og:title 이 홈이 아니라 자기 것 (canonical 과 같은 주소)", async () => {
    const { sectionListMetadata } = await import("@/components/SectionListPage");
    for (const section of POST_SECTIONS) {
      for (const page of [1, 2]) {
        const meta = sectionListMetadata(section, page);
        const own = pageHref(`/${section}`, page);
        assert.equal(meta.alternates?.canonical, own, "페이지마다 자기 주소가 canonical (1페이지로 몰지 않음)");
        assert.equal(meta.openGraph?.url, own);
        assert.deepEqual({ absolute: meta.openGraph?.title }, meta.title);
      }
    }
  });

  // 2026-11-18 Bing 사이트 검사: 내부 링크 5개가 404 (주소모음에 없는 항목을 가리킴) — 비교·체크리스트의 주소모음 연결은 모두 실제 항목이어야
  await test("비교·체크리스트가 가리키는 주소모음 항목이 모두 실제로 있다 (깨진 내부 링크 없음)", async () => {
    const { getHub } = await import("@/lib/picks");
    const { COMPARISONS } = await import("@/lib/comparisons");
    const { CHECKLISTS } = await import("@/lib/checklists");
    const refs: { from: string; category: string; hub: string }[] = [];
    const walk = (from: string, v: unknown): void => {
      if (Array.isArray(v)) return v.forEach((x) => walk(from, x));
      if (!v || typeof v !== "object") return;
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
        if ((k === "pickRef" || k === "relatedPick") && x && typeof x === "object") {
          const r = x as { category: string; hub: string };
          refs.push({ from, category: r.category, hub: r.hub });
        } else if (k === "relatedPicks" && Array.isArray(x)) {
          for (const r of x as { category: string; hub: string }[]) refs.push({ from, category: r.category, hub: r.hub });
        } else walk(from, x);
      }
    };
    for (const c of COMPARISONS) walk(`vs/${c.slug}`, c);
    for (const c of CHECKLISTS) walk(`checklist/${c.slug}`, c);
    assert.ok(refs.length > 10, "연결을 하나도 못 찾음 — 데이터 모양이 바뀌었나");
    const broken = refs.filter((r) => !getHub(r.category, r.hub)).map((r) => `${r.from} → /picks/${r.category}/${r.hub}`);
    assert.deepEqual(broken, []);
  });

  // 같은 검사: 쇼핑 글 하단 상품 바 사진에 대체 텍스트가 비어 있었음 (쇼핑 글 9편 전부)
  await test("쇼핑 글 하단 상품 바 사진에 대체 텍스트(alt)가 있다", () => {
    const src = read(join(ROOT, "src", "components", "ShopProductBottomBar.tsx"));
    assert.ok(!/alt=""/.test(src), "빈 alt");
    assert.match(src, /alt=\{`\$\{product\.name\} 사진`\}/);
  });

  // 2026-12-15: 애드센스 탈락 → 쿠팡 파트너스만. 광고 안 나오는 애드센스 스크립트가 모든 페이지를 느리게 하지 않게 흔적이 없어야 한다
  await test("애드센스를 안 쓴다: 스크립트·확인 메타·ads.txt 없음", () => {
    const layout = read(join(ROOT, "src", "app", "layout.tsx"));
    assert.ok(!/googlesyndication|adsbygoogle|google-adsense-account|ADSENSE_CLIENT/.test(layout), "layout 에 애드센스 흔적");
    assert.ok(!existsSync(join(ROOT, "public", "ads.txt")), "public/ads.txt 가 남아 있음");
  });

  // 2026-11-30: 쇼핑·생활정보 목록에 페이지 나누기가 없었다 (최신 100편까지만 한 화면 — 그 뒤 글은 목록에서 사라짐)
  await test("목록 페이지 나누기: 번호 계산·주소 규칙", () => {
    assert.equal(LIST_PAGE_SIZE, 20);
    assert.deepEqual(pageRange(1), { from: 0, to: 19 });
    assert.deepEqual(pageRange(3), { from: 40, to: 59 });
    assert.equal(totalPages(0), 1);
    assert.equal(totalPages(20), 1);
    assert.equal(totalPages(21), 2);
    // 1페이지는 원래 주소 하나만 (중복 주소 없음), 이상한 값은 받지 않는다
    assert.equal(pageHref("/shop", 1), "/shop");
    assert.equal(pageHref("/info", 2), "/info/page/2");
    for (const bad of ["0", "02", "-1", "abc", "2.5", "", "999999"]) assert.equal(parsePageNumber(bad), null, bad);
    assert.equal(parsePageNumber("2"), 2);
    assert.deepEqual(pageWindow(1, 1), [1]);
    assert.deepEqual(pageWindow(5, 10), [1, "…", 3, 4, 5, 6, 7, "…", 10]);
    assert.deepEqual(pageWindow(2, 4), [1, 2, 3, 4]);
  });

  await test("목록 2페이지부터도 캐시되고, 발행 때 같이 새로 만든다", () => {
    for (const s of ["shop", "info", "blog"]) {
      const route = read(join(APP, s, "page", "[n]", "page.tsx"));
      assert.match(route, /export const revalidate = 3600;/, `${s}/page/[n] 캐시`);
      assert.match(route, /generateStaticParams/, `${s}/page/[n] 는 searchParams 없이 경로로 (동적 렌더링 방지)`);
      assert.ok(!/searchParams/.test(route), `${s}/page/[n] 에 searchParams 쓰면 매 요청 서버 렌더링`);
      assert.match(read(join(ROOT, "src", "lib", "shop-revalidate.ts")), new RegExp(`"/${s}/page/\\[n\\]"`), `${s} 발행 때 N페이지 갱신`);
    }
    const list = read(join(ROOT, "src", "components", "SectionListPage.tsx"));
    // 빌드 중 DB 조회가 실패해도 배포가 멈추지 않게 (실행 중에는 던져서 캐시된 예전 목록 유지)
    assert.match(list, /process\.env\.NEXT_PHASE === PHASE_PRODUCTION_BUILD\) return \{ posts: \[\], total: 0 \}/);
  });

  console.log(`\n캐시 설정 테스트 ${passed}개 통과`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
