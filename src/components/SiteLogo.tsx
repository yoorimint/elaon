"use client";

import { useState } from "react";

type Props = {
  host: string;
  alt: string;
  size: number; // 픽셀 (32, 48, 96 등)
  className?: string;
  src?: string; // 항목에 직접 지정한 공식 로고 (PickItem.logoUrl). 있으면 가장 먼저 쓴다
};

// 로고 후보 순서. 실패(onError)하면 다음 후보로 넘어가고, 다 실패하면 🔗.
//   0. 직접 지정한 공식 로고 — icon.horse 가 글자 타일을 돌려주는 사이트용
//   1. Iconhorse  — favicon, apple-touch-icon, manifest 아이콘 중 가장 큰 것
//   2. Google s2  — 작은 favicon (fallback)
export function logoCandidates(host: string, src?: string): string[] {
  const list: string[] = [];
  if (src) list.push(src);
  if (host) {
    list.push(`https://icon.horse/icon/${host}`);
    list.push(`https://www.google.com/s2/favicons?domain=${host}&sz=128`);
  }
  return list;
}

export function SiteLogo({ host, alt, size, className, src }: Props) {
  const candidates = logoCandidates(host, src);
  const [step, setStep] = useState(0);
  if (step >= candidates.length) {
    return (
      <div
        className={
          (className ?? "") +
          " flex items-center justify-center bg-neutral-100 dark:bg-neutral-900"
        }
        style={{ width: size, height: size }}
        aria-hidden
      >
        <span style={{ fontSize: size * 0.5 }}>🔗</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={candidates[step]}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setStep(step + 1)}
      className={className}
      style={{ objectFit: "contain" }}
    />
  );
}
