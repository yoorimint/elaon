// 쇼핑(/shop)·생활정보(/info)·블로그(/blog) 목록 화면 공용 (서버 컴포넌트). 1페이지는 원래 주소, 2페이지부터 /<섹션>/page/N
// 페이지 계산은 src/lib/pagination.ts, 조회는 listPublishedPage (최신순, 그 섹션 공개 글만)

import type { Metadata } from "next";
import Link from "next/link";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { notFound } from "next/navigation";
import { formatDate } from "@/components/ShopPostParts";
import { pageHref, pageWindow, parsePageNumber, totalPages } from "@/lib/pagination";
import { SECTION_META, sectionPostPath, type PostSection } from "@/lib/post-section";
import { listPublishedPage, type ShopPostListItem } from "@/lib/shop-posts-server";

// 섹션마다 다른 글귀·카드 아랫줄
const LIST_TEXT: Record<PostSection, { title: string; lead: string; description: string; rss: string; cardMeta: (p: ShopPostListItem) => string }> = {
  shop: {
    title: "쇼핑 — 실사용 후기로 살펴본 인기 제품",
    lead: "실사용 후기를 바탕으로 인기 제품의 장단점과 고르는 법을 정리했어요.",
    description: "실제로 써 본 사람들의 후기를 바탕으로 인기 제품의 장단점과 고르는 법을 정리했습니다.",
    rss: "/shop/rss.xml",
    cardMeta: (p) => (p.products ?? []).map((x) => x.name).join(" vs "),
  },
  info: {
    title: "생활정보 — 알아 두면 쓸모 있는 생활 정보",
    lead: "생활에 바로 쓸 수 있는 정보를 정리했어요.",
    description: "생활에 바로 쓸 수 있는 정보를 정리했습니다.",
    rss: "/rss.xml",
    cardMeta: (p) => (p.published_at ? formatDate(p.published_at) : ""),
  },
  blog: {
    title: "블로그 — 직접 겪고 쓴 이야기",
    lead: "직접 겪어 보고 느낀 것을 적었어요.",
    description: "직접 겪어 보고 느낀 것을 솔직하게 적은 이야기입니다.",
    rss: "/rss.xml",
    cardMeta: (p) => (p.published_at ? formatDate(p.published_at) : ""),
  },
};

// /page/N 주소 조각 → 페이지 번호. 1·이상한 값은 404 (1페이지는 원래 주소 하나만 — 중복 주소를 만들지 않는다)
export function pageFromParam(raw: string): number {
  const n = parsePageNumber(raw);
  if (!n || n < 2) notFound();
  return n;
}

export function sectionListMetadata(section: PostSection, page: number): Metadata {
  const t = LIST_TEXT[section];
  const url = pageHref(SECTION_META[section].path, page);
  const title = page > 1 ? `${t.title} (${page}페이지)` : t.title;
  return {
    title: { absolute: title },
    description: t.description,
    alternates: { canonical: url, types: { "application/rss+xml": t.rss } },
    // 안 적으면 layout.tsx 의 홈 값(주소·제목)을 물려받아 공유 주소가 홈으로 나간다 (12/21)
    openGraph: { type: "website", siteName: "eloan", locale: "ko_KR", url, title, description: t.description },
    twitter: { card: "summary", title, description: t.description },
  };
}

// 조회 실패: 실행 중이면 던진다 → 캐시된 예전 목록이 그대로 보인다 (빈 목록을 1시간 캐시하지 않게).
// 빌드 중이면 빈 목록 → DB 가 잠깐 안 돼도 배포 전체가 실패하지 않는다 (1시간 안에, 또는 다음 발행 때 다시 만든다)
async function loadPage(section: PostSection, page: number) {
  try {
    return await listPublishedPage(section, page);
  } catch (e) {
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) return { posts: [], total: 0 };
    throw e;
  }
}

export default async function SectionListPage({ section, page }: { section: PostSection; page: number }) {
  const { posts, total } = await loadPage(section, page);
  const last = totalPages(total);
  if (page > 1 && posts.length === 0) notFound();
  const base = SECTION_META[section].path;
  const t = LIST_TEXT[section];

  return (
    <main className="mx-auto max-w-3xl px-5 py-8 sm:py-12">
      <h1 className="text-2xl sm:text-3xl font-bold">
        {SECTION_META[section].name}
        {page > 1 && <span className="ml-2 text-base font-normal text-neutral-500">{page}페이지</span>}
      </h1>
      <p className="mt-1 text-sm text-neutral-500">{t.lead}</p>

      {posts.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 p-8 text-center text-sm text-neutral-500">
          아직 글이 없습니다.
        </div>
      ) : (
        <ul className="mt-6 grid gap-3">
          {posts.map((p) => {
            const meta = t.cardMeta(p);
            return (
              <li key={p.slug}>
                <Link
                  href={sectionPostPath(section, p.slug)}
                  className="block rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 hover:border-brand"
                >
                  <div className="font-semibold">{p.title}</div>
                  {p.description && (
                    <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300 line-clamp-2">{p.description}</p>
                  )}
                  {meta && <div className="mt-2 text-xs text-neutral-500">{meta}</div>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {last > 1 && <Pager base={base} current={page} last={last} />}
    </main>
  );
}

// 페이지 번호 줄 — 검색엔진이 따라갈 수 있게 일반 <a href> 링크 (Link 가 a 로 그려짐)
function Pager({ base, current, last }: { base: string; current: number; last: number }) {
  const cell = "min-w-9 h-9 px-2 inline-flex items-center justify-center rounded-lg text-sm";
  return (
    <nav aria-label="페이지" className="mt-8 flex flex-wrap items-center justify-center gap-1">
      {current > 1 && (
        <Link href={pageHref(base, current - 1)} className={`${cell} border border-neutral-200 dark:border-neutral-800 hover:border-brand`}>
          이전
        </Link>
      )}
      {pageWindow(current, last).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className={`${cell} text-neutral-400`}>…</span>
        ) : p === current ? (
          <span key={p} aria-current="page" className={`${cell} bg-brand text-white font-semibold`}>{p}</span>
        ) : (
          <Link key={p} href={pageHref(base, p)} className={`${cell} border border-neutral-200 dark:border-neutral-800 hover:border-brand`}>
            {p}
          </Link>
        ),
      )}
      {current < last && (
        <Link href={pageHref(base, current + 1)} className={`${cell} border border-neutral-200 dark:border-neutral-800 hover:border-brand`}>
          다음
        </Link>
      )}
    </nav>
  );
}
