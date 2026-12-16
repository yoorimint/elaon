// 주소모음(/picks) 목록 페이지들의 "마지막으로 바뀐 날".
// 사이트맵 lastmod 와 구조화 데이터 dateModified 가 같은 값을 쓰도록 한곳에 모은다.
// 원칙: 접속 시각(now)이 아니라 데이터에 적힌 실제 수정일만 쓴다 — 매번 바뀌는 날짜는 검색엔진이 무시한다.
import { PICK_CATEGORIES, categoryUpdatedAt, latestDate } from "@/lib/picks";
import { COMPARISONS } from "@/lib/comparisons";
import { CHECKLISTS } from "@/lib/checklists";

export { categoryUpdatedAt, hubUpdatedAt } from "@/lib/picks";

// /picks — 분류 중 가장 최근에 바뀐 날
export function picksHomeUpdatedAt(): string {
  return latestDate(...PICK_CATEGORIES.map(categoryUpdatedAt));
}

// /picks/vs — 비교 글 중 가장 최근에 바뀐 날
export function comparisonsUpdatedAt(): string {
  return latestDate(...COMPARISONS.map((c) => c.updatedAt));
}

// /picks/checklist — 체크리스트 중 가장 최근에 바뀐 날
export function checklistsUpdatedAt(): string {
  return latestDate(...CHECKLISTS.map((c) => c.updatedAt));
}
