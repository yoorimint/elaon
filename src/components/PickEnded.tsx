import type { PickItem } from "@/lib/picks";

// 서비스가 끝난 주소모음 항목 표시 — 항목은 지우지 않고 종료 사실을 알린다.
// 목록 카드와 상세 페이지가 같은 모양을 쓰도록 한곳에 모았다.

export function EndedBadge({ item, large }: { item: PickItem; large?: boolean }) {
  if (!item.ended) return null;
  return (
    <span
      className={
        (large ? "text-[12px] px-2 " : "text-[10px] px-1.5 ") +
        "font-semibold rounded-full bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 py-0.5"
      }
    >
      서비스 종료
    </span>
  );
}

export function EndedBox({ item }: { item: PickItem }) {
  const ended = item.ended;
  if (!ended) return null;
  return (
    <p className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 px-3 py-2 text-[13px] leading-relaxed text-neutral-700 dark:text-neutral-300">
      ⛔ <span className="font-semibold">{ended.date} 서비스 종료</span> · {ended.note}
    </p>
  );
}

// "바로가기" 버튼이 갈 곳 — 종료된 서비스는 공식 종료 안내로 보낸다.
export function pickVisit(item: PickItem): { href: string; label: string } {
  if (item.ended) return { href: item.ended.infoUrl ?? item.url, label: "종료 안내" };
  return { href: item.url, label: "바로가기" };
}
