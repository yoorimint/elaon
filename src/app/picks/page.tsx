import { PicksPostLinks } from "@/components/PicksPostLinks";
import type { Metadata } from "next";
import Link from "next/link";
import { PICK_CATEGORIES, PICK_BY_SLUG, HUB_FAQ, livePickCount, totalPickCount } from "@/lib/picks";
import { picksHomeUpdatedAt } from "@/lib/picks-dates";
import { CHECKLISTS } from "@/lib/checklists";
import { COMPARISONS } from "@/lib/comparisons";
import {
  JsonLd,
  breadcrumbLd,
  faqLd,
  collectionPageLd,
} from "@/components/JsonLd";

const SITE = "https://www.eloan.kr";
const HUB_URL = `${SITE}/picks`;

// 정적 생성 + ISR (24시간) — SEO·캐시 친화. 데이터(picks.ts) 변경 시 새 빌드로 반영.
// 내용은 내장 데이터(배포 때만 바뀜) + 아래 글 링크(PicksPostLinks)뿐 → 하루 캐시.
// (예전 1시간은 페이지마다 하루 24번까지 다시 그렸다)
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "주소모음 — AI·정부지원금·무료리소스·코인 도구 디렉토리",
  description: picksHomeDescription(),
  alternates: { canonical: HUB_URL },
  keywords: [
    "주소모음",
    "사이트 모음",
    "AI 도구 디렉토리",
    "정부지원금 사이트",
    "무료 리소스 사이트",
    "유용한 사이트 모음",
  ],
  openGraph: {
    type: "website",
    title: "주소모음 — AI·정부지원금·무료리소스·코인 도구 디렉토리",
    description:
      "한국에서 바로 쓰는 사이트만 카테고리별로 정리한 디렉토리입니다.",
    url: HUB_URL,
    locale: "ko_KR",
    siteName: "eloan",
  },
};

// 검색 설명 — 개수는 데이터에서 센다 (예전엔 분류별 개수를 손으로 적어 실제 개수와 10개씩 어긋났다)
function picksHomeDescription(): string {
  const n = (slug: keyof typeof PICK_BY_SLUG) => livePickCount(PICK_BY_SLUG[slug]);
  return (
    `한국에서 바로 쓰는 사이트 ${totalPickCount()}곳을 ${PICK_CATEGORIES.length}개 분류로 정리했습니다. ` +
    `AI 도구 ${n("ai")}개, 정부지원금·환급금 ${n("money")}곳, 상업용 무료 리소스 ${n("free")}개, 코인·주식 무료 도구 ${n("coin")}개 — 가격·사용법·대안까지.`
  );
}

export default function PicksHubPage() {
  const total = totalPickCount();

  return (
    <>
      <JsonLd
        data={collectionPageLd({
          name: "주소모음 — AI·정부지원금·무료리소스·코인 도구",
          description:
            "한국에서 바로 쓰는 사이트만 카테고리별로 정리한 디렉토리입니다.",
          url: HUB_URL,
          dateModified: picksHomeUpdatedAt(),
        })}
      />
      <JsonLd
        data={breadcrumbLd([
          { name: "홈", url: `${SITE}/` },
          { name: "주소모음", url: HUB_URL },
        ])}
      />
      <JsonLd data={faqLd(HUB_FAQ)} />

      <main className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
        <nav className="text-sm text-neutral-500">
          <Link href="/" className="hover:text-neutral-900 dark:hover:text-white">
            홈
          </Link>
          {" / "}
          <span className="text-neutral-700 dark:text-neutral-300">
            주소모음
          </span>
        </nav>

        <header className="mt-3 mb-8">
          <h1 className="text-2xl sm:text-4xl font-bold">📚 주소모음</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
            <span>총 {total}개 사이트</span>
            <span>·</span>
            <span>{PICK_CATEGORIES.length}개 카테고리</span>
          </div>
        </header>

        <section className="mb-10 space-y-3 text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300">
          <p>
            AI 도구, 정부지원금·환급금, 상업용 무료 리소스, 코인·주식 무료 도구를 카테고리별로 정리한 디렉토리입니다. 한국에서 가입·결제·이용이 가능한 합법·공식 서비스만 포함합니다.
          </p>
          <p>
            각 항목에는 한 줄 요약, 자세한 설명, 사용 시나리오, 가격 정보, 같은 카테고리의 대안 서비스가 함께 표기되어 있습니다. 어떤 사이트가 어떤 용도에 어울리고 어떤 함정이 있는지 카드 형태로 비교할 수 있습니다.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4 text-neutral-800 dark:text-neutral-200 border-l-4 border-brand pl-3">
            카테고리
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {PICK_CATEGORIES.map((cat) => {
              const count = livePickCount(cat);
              return (
                <Link
                  key={cat.slug}
                  href={`/picks/${cat.slug}`}
                  className="group rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 hover:border-brand hover:shadow-md transition"
                >
                  <div className="flex items-start gap-3">
                    <div className="text-3xl shrink-0">{cat.emoji}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <h3 className="text-lg font-bold group-hover:text-brand transition">
                          {cat.shortTitle}
                        </h3>
                        <span className="text-xs text-neutral-500">
                          {count}개
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {cat.oneLiner}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4 text-neutral-800 dark:text-neutral-200 border-l-4 border-brand pl-3">
            비교
          </h2>
          <Link
            href="/picks/vs"
            className="block rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 hover:border-brand hover:shadow-md transition"
          >
            <div className="flex items-start gap-3">
              <div className="text-3xl shrink-0">🆚</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <h3 className="text-lg font-bold group-hover:text-brand transition">비교</h3>
                  <span className="text-xs text-neutral-500">{COMPARISONS.length}개</span>
                </div>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  한국에서 가장 많이 비교되는 도구·서비스를 점수·시나리오·표로 빠르게 비교.
                </p>
              </div>
            </div>
          </Link>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4 text-neutral-800 dark:text-neutral-200 border-l-4 border-brand pl-3">
            체크리스트
          </h2>
          <Link
            href="/picks/checklist"
            className="block rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 hover:border-brand hover:shadow-md transition"
          >
            <div className="flex items-start gap-3">
              <div className="text-3xl shrink-0">✅</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <h3 className="text-lg font-bold group-hover:text-brand transition">
                    체크리스트
                  </h3>
                  <span className="text-xs text-neutral-500">
                    {CHECKLISTS.length}개
                  </span>
                </div>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  마감이 정해진 일을 빠뜨리지 않게 정리한 인터랙티브 가이드. 본인 상황별 자동 필터링과 진행률 저장.
                </p>
              </div>
            </div>
          </Link>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4">❓ 자주 묻는 질문</h2>
          <div className="space-y-3">
            {HUB_FAQ.map((f, i) => (
              <details
                key={i}
                className="group rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 open:border-brand transition"
              >
                <summary className="cursor-pointer font-semibold text-[15px] text-neutral-800 dark:text-neutral-100 list-none flex items-start gap-2">
                  <span className="text-brand shrink-0">Q.</span>
                  <span className="flex-1">{f.q}</span>
                  <span className="text-neutral-400 group-open:rotate-180 transition shrink-0">
                    ▾
                  </span>
                </summary>
                <p className="mt-3 pl-6 text-[14px] leading-relaxed text-neutral-700 dark:text-neutral-300">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </section>
        <PicksPostLinks path="/picks" />
      </main>
    </>
  );
}
