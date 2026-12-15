// 글 안 쿠팡 배너 자리 정하기 (순수 함수 — 테스트: scripts/shop/site-bar.test.ts). 설정은 src/lib/ads-config.ts INLINE_COUPANG_BANNERS.
//  - top: 첫 글 문단 바로 아래 (글을 먼저 보여 주고, 첫 화면 안에서 보이게 — 맨 위는 구글이 싫어하는 자리)
//  - mid: 글 가운데에 가장 가까운 소제목 바로 앞 (문단 흐름을 끊지 않게). 소제목이 없으면 가운데 문단 아래
//  - end: 마지막 블록 아래
//  배너끼리 너무 붙지 않게 top·mid·end 사이에 블록이 최소 MIN_GAP 개 있어야 한다. 짧은 글은 mid·top 을 건너뛴다.

import type { InlineBannerPosition } from "./ads-config";

type BlockLike = { type: string; text?: string };

const MIN_GAP = 3;

/** 블록 번호 → 그 블록 "다음에" 넣을 배너 자리 */
export function inlineBannerPlan(blocks: readonly BlockLike[]): Map<number, InlineBannerPosition> {
  const plan = new Map<number, InlineBannerPosition>();
  const n = blocks.length;
  if (n === 0) return plan;
  const end = n - 1;

  const firstPara = blocks.findIndex((b) => b.type === "paragraph" && (b.text ?? "").trim() !== "");
  const top = firstPara >= 0 && end - firstPara >= MIN_GAP ? firstPara : -1;
  if (top >= 0) plan.set(top, "top");

  // 가운데 후보: top 이후 MIN_GAP, end 이전 MIN_GAP 안쪽
  const lo = (top >= 0 ? top : 0) + MIN_GAP;
  const hi = end - MIN_GAP;
  const middle = n / 2;
  const nearest = (idxs: number[]) => idxs.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
  // 소제목 h 앞에 넣는다 = h-1 다음
  const headings = blocks.map((b, i) => (b.type === "heading" ? i - 1 : -1)).filter((i) => i >= lo && i <= hi);
  const paras = blocks.map((b, i) => (b.type === "paragraph" ? i : -1)).filter((i) => i >= lo && i <= hi);
  const mid = headings.length ? nearest(headings) : paras.length ? nearest(paras) : undefined;
  if (mid !== undefined) plan.set(mid, "mid");

  plan.set(end, "end");
  return plan;
}

/** 주소모음 화면처럼 같은 모양 묶음이 여러 개일 때 가운데 배너를 넣을 묶음 번호 (그 묶음 "앞"). 2개 미만이면 null */
export function middleSectionIndex(count: number): number | null {
  return count >= 2 ? Math.floor(count / 2) : null;
}
