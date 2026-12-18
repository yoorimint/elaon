import { PicksPostLinks } from "@/components/PicksPostLinks";
import { InlineCoupangBanner } from "@/components/InlineCoupangBanner";
import type { Metadata } from "next";
import Link from "next/link";
import { domainToUnicode } from "node:url"; // 한글 도메인(xn--...)을 읽을 수 있는 글자로 표시
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  listHubs,
  getHub,
  hubMeta,
  hubUpdatedAt,
  pickPageType,
  type PickPageType,
  getPickCategory,
  pricingLabel,
  displayName,
  autoSlug,
  type SubItem,
  type DetailContent,
  type PickItem,
  type Contact,
  type PickCategory,
} from "@/lib/picks";
import {
  JsonLd,
  breadcrumbLd,
  itemListLd,
  collectionPageLd,
  faqLd,
} from "@/components/JsonLd";
import { SiteLogo } from "@/components/SiteLogo";
import { EndedBadge, EndedBox, pickVisit } from "@/components/PickEnded";

const SITE = "https://www.eloan.kr";

type Params = { slug: string; hub: string };

// 아래 글 링크(PicksPostLinks)가 DB 글 목록을 쓰므로 하루마다 새로 만든다 (내린 글로 가는 링크가 오래 남지 않게)
export const revalidate = 86400;

export function generateStaticParams(): Params[] {
  return listHubs().map((e) => ({ slug: e.categorySlug, hub: e.hubSlug }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const entry = getHub(params.slug, params.hub);
  if (!entry) return { title: "주소모음 — 페이지를 찾을 수 없습니다" };
  const url = `${SITE}/picks/${params.slug}/${params.hub}`;
  const { title, description } = hubMeta(entry.item, params.slug);
  return {
    title,
    description,
    alternates: { canonical: url },
    keywords: entry.item.detailContent?.relatedKeywords,
    openGraph: {
      type: "article",
      title,
      description,
      url,
      locale: "ko_KR",
      siteName: "eloan",
      images: entry.item.imageUrl ? [entry.item.imageUrl] : undefined,
    },
  };
}

function isExternal(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function SubItemCard({ sub }: { sub: SubItem }) {
  const external = sub.url ? isExternal(sub.url) : false;
  const linkProps = external
    ? { target: "_blank", rel: "noopener noreferrer nofollow" as const }
    : {};
  return (
    <article className="relative rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 hover:border-brand transition flex flex-col">
      {sub.url && (
        <a
          href={sub.url}
          {...linkProps}
          aria-label={`${sub.name} 바로가기`}
          className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-brand text-white px-3 py-1.5 text-[12px] font-bold hover:bg-brand-dark hover:scale-105 transition shadow-sm whitespace-nowrap"
        >
          바로가기
          {external && <span className="text-[10px]">↗</span>}
        </a>
      )}

      <header className="mb-2 pr-24">
        <h3 className="font-bold text-[16px] text-neutral-800 dark:text-neutral-100">
          {sub.name}
        </h3>
        {sub.blurb && (
          <p className="mt-1 text-[13px] font-medium text-neutral-600 dark:text-neutral-400">
            {sub.blurb}
          </p>
        )}
      </header>

      {sub.details && (
        <p className="text-[13px] leading-relaxed text-neutral-700 dark:text-neutral-300 mb-3">
          {sub.details}
        </p>
      )}

      <dl className="space-y-1.5 text-[12px]">
        {sub.amount && (
          <div className="flex gap-2">
            <dt className="shrink-0 w-14 font-semibold text-neutral-500">
              💰 금액
            </dt>
            <dd className="text-neutral-700 dark:text-neutral-300">
              {sub.amount}
            </dd>
          </div>
        )}
        {sub.eligibility && (
          <div className="flex gap-2">
            <dt className="shrink-0 w-14 font-semibold text-neutral-500">
              👤 자격
            </dt>
            <dd className="text-neutral-700 dark:text-neutral-300">
              {sub.eligibility}
            </dd>
          </div>
        )}
        {sub.applyWhen && (
          <div className="flex gap-2">
            <dt className="shrink-0 w-14 font-semibold text-neutral-500">
              📅 시기
            </dt>
            <dd className="text-neutral-700 dark:text-neutral-300">
              {sub.applyWhen}
            </dd>
          </div>
        )}
      </dl>
    </article>
  );
}

function HeroSection({ item }: { item: PickItem }) {
  const itemExternal = isExternal(item.url);
  const itemLinkProps = itemExternal
    ? { target: "_blank", rel: "noopener noreferrer nofollow" as const }
    : {};
  const host = itemExternal ? hostname(item.url) : "";
  const visit = pickVisit(item);
  return (
    <>
      {item.imageUrl && (
        <Image
          src={item.imageUrl}
          alt={`${item.name} 공식 미리보기`}
          width={1200}
          height={630}
          priority
          unoptimized
          className="mt-3 w-full aspect-[1200/630] object-cover rounded-2xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        />
      )}
      <header
        className={`mt-${item.imageUrl ? "6" : "3"} mb-8 flex items-start gap-4`}
      >
        {host && (
          <SiteLogo
            host={host}
            src={item.logoUrl}
            alt={`${item.name} 로고`}
            size={80}
            className="shrink-0 w-20 h-20 rounded-2xl bg-neutral-100 dark:bg-neutral-900 p-3"
          />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline gap-2 mb-2">
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
              {displayName(item)}
            </h1>
            {!item.ended && (
              <span className="text-[12px] font-semibold rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 px-2 py-0.5">
                {pricingLabel(item.pricing)}
              </span>
            )}
            {item.korean && (
              <span className="text-[12px] font-semibold rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 px-2 py-0.5">
                KR
              </span>
            )}
            <EndedBadge item={item} large />
          </div>
          <p className="text-[15px] font-medium text-neutral-700 dark:text-neutral-300">
            {item.blurb}
          </p>
          {item.ended && (
            <div className="mt-3">
              <EndedBox item={item} />
            </div>
          )}
          {itemExternal && (
            <a
              href={visit.href}
              {...itemLinkProps}
              className={
                "mt-4 inline-flex items-center gap-1.5 rounded-full text-white px-5 py-2.5 text-sm font-bold hover:scale-105 transition shadow-sm " +
                (item.ended ? "bg-neutral-500 hover:bg-neutral-600" : "bg-brand hover:bg-brand-dark")
              }
            >
              {item.name} {visit.label} ↗
            </a>
          )}
          {item.contact && <ContactLine contact={item.contact} />}
        </div>
      </header>
    </>
  );
}

function SiteInfoBox({ item }: { item: PickItem }) {
  const itemExternal = isExternal(item.url);
  const itemLinkProps = itemExternal
    ? { target: "_blank", rel: "noopener noreferrer nofollow" as const }
    : {};
  const host = itemExternal ? hostname(item.url) : "";
  return (
    <section className="mb-10 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 p-5">
      <div className="flex flex-wrap items-start gap-3 justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-semibold text-neutral-800 dark:text-neutral-100">
            🏛️ {item.name} 사이트 정보
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-neutral-700 dark:text-neutral-300">
            {item.details}
          </p>
        </div>
        {itemExternal && (
          <a
            href={pickVisit(item).href}
            {...itemLinkProps}
            className="shrink-0 inline-flex items-center gap-1 rounded-full border border-brand text-brand bg-white dark:bg-neutral-950 px-3.5 py-1.5 text-sm font-semibold hover:bg-brand hover:text-white transition"
          >
            {domainToUnicode(host)} ↗
          </a>
        )}
      </div>
    </section>
  );
}

function BasicFactsSection({ item }: { item: PickItem }) {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold mb-4 text-neutral-800 dark:text-neutral-200 border-l-4 border-brand pl-3">
        📌 기본 정보
      </h2>
      <dl className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4">
          <dt className="text-[12px] font-semibold text-neutral-500 mb-1">
            💰 요금
          </dt>
          <dd className="text-[14px] text-neutral-800 dark:text-neutral-200">
            {item.pricingNote ?? pricingLabel(item.pricing)}
          </dd>
        </div>
        {item.founded && (
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4">
            <dt className="text-[12px] font-semibold text-neutral-500 mb-1">
              📅 출시
            </dt>
            <dd className="text-[14px] text-neutral-800 dark:text-neutral-200">
              {item.founded}년
            </dd>
          </div>
        )}
        {item.alternatives && item.alternatives.length > 0 && (
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 sm:col-span-2">
            <dt className="text-[12px] font-semibold text-neutral-500 mb-1">
              🔄 비슷한 도구 (대안)
            </dt>
            <dd className="text-[14px] text-neutral-800 dark:text-neutral-200">
              {item.alternatives.join(", ")}
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}

// 고객센터 — 맨 위 바로가기 아래 한 줄 (모든 상세 페이지 공통). "○○ 고객센터"로 찾아온 사람에게 답 먼저.
// 번호는 눌러서 바로 걸 수 있게, 확인한 공식 페이지와 날짜를 같이 (출처가 분명해야 AI 검색도 인용한다)
function ContactLine({ contact }: { contact: Contact }) {
  const tel = /^[\d-]+$/.test(contact.phone) ? `tel:${contact.phone.replace(/-/g, "")}` : null;
  return (
    <p className="mt-3 text-[14px] text-neutral-700 dark:text-neutral-300">
      ☎️ 고객센터{" "}
      {tel ? (
        <a href={tel} className="font-bold text-brand">
          {contact.phone}
        </a>
      ) : (
        <b>{contact.phone}</b>
      )}
      {contact.hours && <span> · {contact.hours}</span>}
      {contact.note && <span> · {contact.note}</span>}
      <span className="block mt-0.5 text-[12px] text-neutral-500">
        <a href={contact.source} target="_blank" rel="noopener noreferrer" className="underline">
          공식 안내
        </a>{" "}
        기준 {contact.checkedAt} 확인
      </span>
    </p>
  );
}

function UseCasesSection({ item }: { item: PickItem }) {
  if (!item.useCases || item.useCases.length === 0) return null;
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold mb-4 text-neutral-800 dark:text-neutral-200 border-l-4 border-brand pl-3">
        💡 이럴 때 씁니다
      </h2>
      <ul className="grid sm:grid-cols-2 gap-2">
        {item.useCases.map((u, i) => (
          <li
            key={i}
            className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-4 py-3 text-[14px] text-neutral-700 dark:text-neutral-300"
          >
            {u}
          </li>
        ))}
      </ul>
    </section>
  );
}

function TipSection({ item }: { item: PickItem }) {
  if (!item.tip) return null;
  return (
    <section className="mb-10 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-5">
      <h2 className="text-base font-bold mb-2 text-amber-700 dark:text-amber-400">
        💡 실전 팁
      </h2>
      <p className="text-[14px] leading-relaxed text-neutral-700 dark:text-neutral-300">
        {item.tip}
      </p>
    </section>
  );
}

function HubBody({
  item,
  subItems,
}: {
  item: PickItem;
  subItems: SubItem[];
}) {
  return (
    <>
      <HeroSection item={item} />
      <SiteInfoBox item={item} />
      <InlineCoupangBanner position="top" />
      <section className="mb-10">
        <h2 className="text-xl font-bold mb-4 text-neutral-800 dark:text-neutral-200 border-l-4 border-brand pl-3">
          📋 신청·이용 가능 항목 {subItems.length}가지
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {subItems.map((sub, i) => (
            <SubItemCard key={i} sub={sub} />
          ))}
        </div>
      </section>
    </>
  );
}

function RichDetailBody({
  item,
  detail,
  pageType,
}: {
  item: PickItem;
  detail: DetailContent;
  pageType: PickPageType;
}) {
  // 공공 신청·조회 사이트는 "이용 비용", 거래소는 "수수료"
  const pricingHeading = { tool: "💰 가격 플랜 비교", apply: "💰 이용 비용", lookup: "💰 이용 비용", exchange: "💰 수수료" }[pageType];
  return (
    <>
      <HeroSection item={item} />

      <section className="mb-10 space-y-3 text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300">
        {detail.longIntro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>

      <InlineCoupangBanner position="top" />

      {detail.features.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4 text-neutral-800 dark:text-neutral-200 border-l-4 border-brand pl-3">
            ✨ 주요 기능
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {detail.features.map((f, i) => (
              <article
                key={i}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4"
              >
                <h3 className="font-bold text-[15px] text-neutral-800 dark:text-neutral-100 mb-1">
                  {f.title}
                </h3>
                <p className="text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {f.body}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {detail.pricingPlans && detail.pricingPlans.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4 text-neutral-800 dark:text-neutral-200 border-l-4 border-brand pl-3">
            {pricingHeading}
          </h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {detail.pricingPlans.map((p, i) => (
              <article
                key={i}
                className={`rounded-2xl border p-4 flex flex-col ${
                  p.recommended
                    ? "border-brand bg-brand/5 ring-2 ring-brand/30"
                    : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950"
                }`}
              >
                {p.recommended && (
                  <span className="inline-block self-start mb-2 text-[10px] font-bold rounded-full bg-brand text-white px-2 py-0.5">
                    추천
                  </span>
                )}
                <h3 className="font-bold text-[16px] text-neutral-800 dark:text-neutral-100">
                  {p.name}
                </h3>
                <div className="mt-1 mb-3 text-brand font-bold text-[18px]">
                  {p.price}
                </div>
                <ul className="text-[13px] space-y-1 text-neutral-700 dark:text-neutral-300">
                  {p.features.map((feat, j) => (
                    <li key={j} className="flex items-start gap-1.5">
                      <span className="text-brand shrink-0">✓</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      )}

      <InlineCoupangBanner position="mid" />

      {(detail.pros || detail.cons) && (
        <section className="mb-10 grid sm:grid-cols-2 gap-3">
          {detail.pros && detail.pros.length > 0 && (
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-5">
              <h2 className="text-base font-bold mb-2 text-emerald-700 dark:text-emerald-400">
                👍 장점
              </h2>
              <ul className="space-y-1 text-[14px] text-neutral-700 dark:text-neutral-300">
                {detail.pros.map((p, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 shrink-0">+</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {detail.cons && detail.cons.length > 0 && (
            <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-5">
              <h2 className="text-base font-bold mb-2 text-amber-700 dark:text-amber-400">
                👎 단점
              </h2>
              <ul className="space-y-1 text-[14px] text-neutral-700 dark:text-neutral-300">
                {detail.cons.map((c, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-amber-600 shrink-0">−</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {detail.koreanContext && (
        <section className="mb-10 rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-5">
          <h2 className="text-base font-bold mb-2 text-blue-700 dark:text-blue-400">
            🇰🇷 한국 사용자 가이드
          </h2>
          <p className="text-[14px] leading-relaxed text-neutral-700 dark:text-neutral-300">
            {detail.koreanContext}
          </p>
        </section>
      )}

      {detail.startingGuide && detail.startingGuide.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4 text-neutral-800 dark:text-neutral-200 border-l-4 border-brand pl-3">
            🚀 시작하기 가이드
          </h2>
          <ol className="space-y-3">
            {detail.startingGuide.map((s) => (
              <li
                key={s.step}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 flex gap-3"
              >
                <div className="shrink-0 w-8 h-8 rounded-full bg-brand text-white font-bold flex items-center justify-center text-[14px]">
                  {s.step}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-[15px] text-neutral-800 dark:text-neutral-100 mb-1">
                    {s.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {s.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {detail.faq && detail.faq.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4 text-neutral-800 dark:text-neutral-200 border-l-4 border-brand pl-3">
            ❓ 자주 묻는 질문
          </h2>
          <div className="space-y-3">
            {detail.faq.map((f, i) => (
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
      )}

      {item.alternatives && item.alternatives.length > 0 && (
        <section className="mb-10 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5">
          <div className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 mb-3">
            🔄 비슷한 도구 (대안)
          </div>
          <div className="flex flex-wrap gap-2">
            {item.alternatives.map((alt, i) => (
              <span
                key={i}
                className="rounded-full bg-neutral-100 dark:bg-neutral-800/60 px-3 py-1 text-[13px] text-neutral-700 dark:text-neutral-300"
              >
                {alt}
              </span>
            ))}
          </div>
        </section>
      )}

      {detail.relatedKeywords && detail.relatedKeywords.length > 0 && (
        <section className="mb-10 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5">
          <div className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 mb-3">
            🔎 관련 검색어
          </div>
          <ul className="flex flex-wrap gap-2 text-[13px]">
            {detail.relatedKeywords.map((k, i) => (
              <li
                key={i}
                className="rounded-full bg-neutral-100 dark:bg-neutral-800/60 px-3 py-1 text-neutral-700 dark:text-neutral-300"
              >
                {k}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function RelatedItemsSection({
  item,
  category,
}: {
  item: PickItem;
  category: PickCategory;
}) {
  // 같은 그룹 안의 다른 항목을 자동 추천
  let related: PickItem[] = [];
  let groupTitle = "";
  for (const g of category.groups) {
    if (g.items.includes(item)) {
      related = g.items.filter((i) => i !== item && !i.ended).slice(0, 6);
      groupTitle = g.title;
      break;
    }
  }
  if (related.length === 0) return null;
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold mb-1 text-neutral-800 dark:text-neutral-200 border-l-4 border-brand pl-3">
        🔗 같은 분류의 다른 사이트
      </h2>
      <p className="mb-4 text-[13px] text-neutral-500 pl-4">
        {groupTitle}
      </p>
      <div className="grid sm:grid-cols-2 gap-3">
        {related.map((r) => {
          const rSlug = autoSlug(r);
          const rHost = isExternal(r.url) ? hostname(r.url) : "";
          return (
            <Link
              key={r.name}
              href={`/picks/${category.slug}/${rSlug}`}
              className="flex items-start gap-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 hover:border-brand transition"
            >
              {rHost && (
                <SiteLogo
                  host={rHost}
                  src={r.logoUrl}
                  alt=""
                  size={36}
                  className="shrink-0 w-9 h-9 rounded-lg bg-neutral-100 dark:bg-neutral-900 p-1"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="font-bold text-[14px] text-neutral-800 dark:text-neutral-100 mb-0.5">
                  {r.name}
                </div>
                <p className="text-[12px] text-neutral-600 dark:text-neutral-400 leading-snug">
                  {r.blurb}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function BasicDetailBody({
  item,
  category,
}: {
  item: PickItem;
  category: PickCategory;
}) {
  return (
    <>
      <HeroSection item={item} />
      <section className="mb-10 text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300">
        <p>{item.details}</p>
      </section>
      <InlineCoupangBanner position="top" />
      <BasicFactsSection item={item} />
      <InlineCoupangBanner position="mid" />
      <UseCasesSection item={item} />
      <TipSection item={item} />
      <RelatedItemsSection item={item} category={category} />
    </>
  );
}

export default function HubPage({ params }: { params: Params }) {
  const entry = getHub(params.slug, params.hub);
  if (!entry) notFound();
  const cat = getPickCategory(params.slug);
  if (!cat) notFound();

  const { item } = entry;
  const pageUrl = `${SITE}/picks/${params.slug}/${params.hub}`;
  const hasSub = !!(item.subItems && item.subItems.length > 0);
  const hasDetail = !!item.detailContent;
  const subItems = item.subItems ?? [];
  const detail = item.detailContent;

  return (
    <>
      <JsonLd
        data={collectionPageLd({
          name: hasSub ? `${item.name} 신청 가능 항목` : item.name,
          description: item.blurb,
          url: pageUrl,
          dateModified: hubUpdatedAt(item),
        })}
      />
      <JsonLd
        data={breadcrumbLd([
          { name: "홈", url: `${SITE}/` },
          { name: "주소모음", url: `${SITE}/picks` },
          { name: cat.shortTitle, url: `${SITE}/picks/${cat.slug}` },
          { name: item.name, url: pageUrl },
        ])}
      />
      {hasSub && (
        <JsonLd
          data={itemListLd({
            name: `${item.name} 주요 서비스`,
            description: item.blurb,
            url: pageUrl,
            items: subItems.map((s) => ({
              name: s.name,
              url:
                s.url && isExternal(s.url)
                  ? s.url
                  : s.url
                    ? `${SITE}${s.url}`
                    : pageUrl,
              description: s.blurb,
            })),
          })}
        />
      )}
      {hasDetail && detail?.faq && detail.faq.length > 0 && (
        <JsonLd data={faqLd(detail.faq)} />
      )}

      <main className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
        <nav className="text-sm text-neutral-500">
          <Link href="/" className="hover:text-neutral-900 dark:hover:text-white">
            홈
          </Link>
          {" / "}
          <Link
            href="/picks"
            className="hover:text-neutral-900 dark:hover:text-white"
          >
            주소모음
          </Link>
          {" / "}
          <Link
            href={`/picks/${cat.slug}`}
            className="hover:text-neutral-900 dark:hover:text-white"
          >
            {cat.shortTitle}
          </Link>
          {" / "}
          <span className="text-neutral-700 dark:text-neutral-300">
            {item.name}
          </span>
        </nav>

        {hasSub ? (
          <HubBody item={item} subItems={subItems} />
        ) : hasDetail && detail ? (
          <RichDetailBody item={item} detail={detail} pageType={pickPageType(item, cat.slug)} />
        ) : (
          <BasicDetailBody item={item} category={cat} />
        )}

        {/* 글 안 쿠팡 배너: 첫 배너·가운데는 본문 종류별(HubBody·RichDetailBody·BasicDetailBody), 끝은 여기 공통 */}
        <InlineCoupangBanner position="end" />

        <div className="mb-8">
          <PicksPostLinks path={`/picks/${params.slug}/${params.hub}`} />
        </div>

        <section className="mb-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5">
          <div className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 mb-2">
            🔙 카테고리로
          </div>
          <Link
            href={`/picks/${cat.slug}`}
            className="inline-block rounded-xl border border-neutral-200 dark:border-neutral-800 px-3 py-2.5 text-sm hover:border-brand hover:text-brand transition"
          >
            {cat.emoji} {cat.shortTitle} 전체 보기
          </Link>
        </section>

        <p className="mt-8 text-xs text-neutral-500 leading-relaxed">
          본 디렉토리는 등록 사이트와 제휴 관계가 없습니다. 가격·자격·기능 정보는
          작성 시점 기준이며, 정확한 최신 내용은 각 사이트의 공식 안내에서 다시
          확인해주세요.
        </p>
      </main>
    </>
  );
}
