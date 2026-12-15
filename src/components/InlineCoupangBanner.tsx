"use client";

// 글 안 쿠팡 다이나믹 배너 (300×300) — 자리·배너 값은 src/lib/ads-config.ts INLINE_COUPANG_BANNERS, 넣을 위치는 src/lib/inline-banner-plan.ts.
// - 자리(300×300 + 고지 문구)를 처음부터 잡아 둬서 배너가 늦게 떠도 글이 밀리지 않는다
// - 화면 가까이(아래 400px) 오면 그때 쿠팡 스크립트를 불러온다 (페이지 속도)
// - 광고 차단·실패·광고 없음이면 자리째 숨긴다
// - 노출: 광고가 뜬 뒤 절반 이상 화면에 보이면 1번 보낸다 (site_bar_event — 로봇·이 기기 제외는 보내지 않음).
//   클릭은 쿠팡 틀(iframe) 안이라 셀 수 없다 → 쿠팡 파트너스 리포트에서 배너(자리)별로 본다
// - 광고 차단 필터에 안 걸리게 클래스·ID 에 ad·banner 같은 단어를 쓰지 않는다

import { useEffect, useRef, useState } from "react";
import { CoupangSlot } from "@/components/CoupangBottomBanner";
import { COUPANG_DISCLOSURE, INLINE_COUPANG_BANNERS, type InlineBannerPosition } from "@/lib/ads-config";

// 노출 보내기는 쓸 때 불러온다 — 글 본문(ShopManualArticle)은 순수 화면 부품이라 DB 연결(supabase)을 끌고 오지 않게
const sendShow = (statId: string) => void import("@/lib/bar-stats-client").then((m) => m.sendBarEvent(statId, "show")).catch(() => {});

type Stage = "waiting" | "loading" | "failed";

export function InlineCoupangBanner({ position }: { position: InlineBannerPosition }) {
  const { banner, statId } = INLINE_COUPANG_BANNERS[position];
  const boxRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>("waiting");
  const [loaded, setLoaded] = useState(false);

  // 화면 가까이 오면 불러오기 시작
  useEffect(() => {
    const box = boxRef.current;
    if (!box || stage !== "waiting") return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setStage("loading");
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(box);
    return () => io.disconnect();
  }, [stage]);

  // 광고가 뜬 뒤 절반 이상 보이면 노출 1번
  useEffect(() => {
    const box = boxRef.current;
    if (!box || !loaded) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.intersectionRatio >= 0.5)) {
          sendShow(statId);
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(box);
    return () => io.disconnect();
  }, [loaded, statId]);

  if (stage === "failed") return null;

  return (
    <div ref={boxRef} className="my-10 flex flex-col items-center" data-slot={`inline-${position}`}>
      <div className="max-w-full overflow-hidden" style={{ width: banner.width, height: banner.height }}>
        {stage === "loading" && <CoupangSlot banner={banner} onFail={() => setStage("failed")} onShown={() => setLoaded(true)} />}
      </div>
      <p className="mt-1 px-2 text-center text-[11px] leading-tight text-neutral-500">{COUPANG_DISCLOSURE}</p>
    </div>
  );
}
