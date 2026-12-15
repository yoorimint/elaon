"use client";

// 글 맞춤 상품 카드 — 글 내용에 맞는 쿠팡 상품 1개 (사진·이름·버튼). 글마다 카드는 표 post_product_cards (src/lib/post-cards-server.ts 가 읽음).
// - 그 글의 "첫 문단 아래" 쿠팡 다이나믹 배너 자리에 대신 들어간다 (ShopManualArticle)
// - 우리가 고른 상품을 추천하는 것이라 카드 아래에 고지 문구 (공정위 추천·보증 심사지침, 쿠팡 파트너스 운영정책)
// - 가격은 적지 않는다 (자주 바뀜 — 버튼을 눌러 쿠팡에서 확인)
// - 노출: 절반 이상 화면에 보이면 1번, 클릭: 누를 때마다 (site_bar_event — 로봇·이 기기 제외는 보내지 않음)
//   집계 id 는 카드 전부 공통 하나 (CONTEXT_CARD_STAT_ID — 관리자 표 '첫 문단 아래 상품 카드' 줄)
// - 광고 차단 필터에 안 걸리게 클래스·ID·파일 이름에 ad·banner 같은 단어를 쓰지 않는다

import { useEffect, useRef } from "react";
import { CONTEXT_CARD_STAT_ID, COUPANG_DISCLOSURE, type ContextProductCard as Card } from "@/lib/ads-config";

// 보내기는 쓸 때 불러온다 — 글 본문(ShopManualArticle)은 순수 화면 부품이라 DB 연결(supabase)을 끌고 오지 않게
const send = (kind: "show" | "click") => void import("@/lib/bar-stats-client").then((m) => m.sendBarEvent(CONTEXT_CARD_STAT_ID, kind)).catch(() => {});

export function ContextProductCard({ card }: { card: Card }) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.intersectionRatio >= 0.5)) {
          send("show");
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(box);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={boxRef} className="my-10 flex flex-col items-center" data-slot="inline-top-card">
      <a
        href={card.href}
        target="_blank"
        rel="sponsored nofollow noopener"
        onClick={() => send("click")}
        onAuxClick={(e) => e.button === 1 && send("click")} // 가운데 버튼(새 탭)도 클릭
        className="block w-[300px] max-w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white no-underline dark:border-neutral-700"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- 이미지 최적화를 끈 사이트 (next.config images.unoptimized) */}
        <img src={card.src} alt={card.alt} width={300} height={300} loading="lazy" className="block aspect-square h-auto w-full object-contain" />
        <div className="border-t border-neutral-100 px-4 pb-4 pt-3 dark:border-neutral-800">
          <p className="line-clamp-2 text-[15px] font-semibold leading-snug text-neutral-900">{card.name}</p>
          <span className="mt-3 block rounded-xl bg-[#e52528] py-2.5 text-center text-[15px] font-bold text-white">쿠팡에서 보기 ›</span>
        </div>
      </a>
      <p className="mt-2 w-[300px] max-w-full text-center text-[12px] leading-snug text-neutral-400">{COUPANG_DISCLOSURE}</p>
    </div>
  );
}
