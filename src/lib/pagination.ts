// 목록 페이지 나누기 (쇼핑 /shop · 생활정보 /info · 블로그 /blog 공용 순수 함수 — 외부 호출 없음, 테스트: scripts/cache-config.test.ts)
//  - 1페이지는 원래 주소(/shop), 2페이지부터 /shop/page/2 — 쿼리(?page=2)를 쓰면 화면이 캐시 없이 매번 그려져 서버 CPU 를 쓴다
//  - 페이지마다 자기 주소를 canonical 로 (구글 권장: 1페이지로 몰지 않는다)

export const LIST_PAGE_SIZE = 20;

// 주소 조각 "2" → 2. 숫자가 아니거나 1 이하·앞자리 0(02)은 null (화면은 404 또는 1페이지로)
export function parsePageNumber(raw: string): number | null {
  if (!/^[1-9]\d{0,4}$/.test(raw)) return null;
  return Number(raw);
}

export const totalPages = (total: number, size = LIST_PAGE_SIZE): number => Math.max(1, Math.ceil(total / size));

// Supabase .range(from, to) 용 (to 포함)
export function pageRange(page: number, size = LIST_PAGE_SIZE): { from: number; to: number } {
  const from = (page - 1) * size;
  return { from, to: from + size - 1 };
}

export const pageHref = (basePath: string, page: number): string => (page <= 1 ? basePath : `${basePath}/page/${page}`);

// 화면에 보일 페이지 번호들 (현재 기준 앞뒤 2개 + 처음·끝, 사이가 비면 "…")
export function pageWindow(current: number, last: number, around = 2): (number | "…")[] {
  const keep = new Set<number>([1, last]);
  for (let p = current - around; p <= current + around; p++) if (p >= 1 && p <= last) keep.add(p);
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}
