"use client";

// 사이트 하단 고정 순환 바 (layout.tsx — 모든 화면 공용). 사주데이·갤럭시 S26·아이폰 듀오를 차례대로 돌린다.
// - 목록·이미지·링크·문구는 src/lib/ads-config.ts ROTATING_BARS, 숨길 화면은 hidesSiteBottomBar (관리자·쇼핑 글).
// - 화면(주소)이 바뀔 때마다 다음 바를 고르고 노출 1번, 누르면 클릭 1번을 보낸다 (src/lib/bar-stats-client.ts).
// - 바 번호는 브라우저에서만 정해지므로 서버 HTML 에는 바가 없고, 화면이 뜬 직후 나타난다 (고정 바라 본문이 밀리지 않음).
// - 쿠팡 바는 아래에 공정위 고지 문구(BottomBarShell), 사주데이 바는 고지 없음.
// - 광고 차단 필터에 안 걸리게 클래스·ID·파일 이름에 ad·banner 같은 단어를 쓰지 않는다.

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BottomBarFrame } from "@/components/BottomBarFrame";
import { BottomBarShell } from "@/components/CoupangBottomBanner";
import { ROTATING_BARS, hidesSiteBottomBar, type RotatingBar } from "@/lib/ads-config";
import { sendBarEvent, takeNextBarIndex } from "@/lib/bar-stats-client";

export function SiteBottomBar() {
  const pathname = usePathname() ?? "";
  const hidden = hidesSiteBottomBar(pathname);
  const [bar, setBar] = useState<RotatingBar | null>(null);

  useEffect(() => {
    if (hidden) {
      setBar(null);
      return;
    }
    const next = ROTATING_BARS[takeNextBarIndex(ROTATING_BARS.length)] ?? null;
    setBar(next);
    if (next) sendBarEvent(next.id, "show");
  }, [pathname, hidden]);

  if (hidden || !bar) return null;

  const link = (
    <a
      href={bar.href}
      target="_blank"
      rel={bar.coupang ? "sponsored nofollow noopener" : "nofollow noopener"}
      onClick={() => sendBarEvent(bar.id, "click")}
      onAuxClick={(e) => e.button === 1 && sendBarEvent(bar.id, "click")} // 가운데 버튼(새 탭)도 클릭
      className="block max-w-full"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- 이미지 최적화를 끈 사이트 (next.config images.unoptimized) */}
      <img src={bar.src} alt={bar.alt} width={bar.width} height={bar.height} className="block h-auto max-w-full rounded-lg" />
    </a>
  );

  if (bar.coupang) return <BottomBarShell>{link}</BottomBarShell>;
  return (
    <BottomBarFrame>
      <div className="flex justify-center px-1 py-1">{link}</div>
    </BottomBarFrame>
  );
}
