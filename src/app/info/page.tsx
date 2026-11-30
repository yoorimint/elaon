import SectionListPage, { sectionListMetadata } from "@/components/SectionListPage";

// 생활정보 목록 1페이지 (2페이지부터 /info/page/N). 화면은 src/components/SectionListPage.tsx
// 발행·내림·삭제 때마다 바로 갱신 요청(revalidateSection — src/lib/shop-revalidate.ts). 그게 실패해도 1시간 안에 보이게
export const revalidate = 3600;

export const metadata = sectionListMetadata("info", 1);

export default function Page() {
  return <SectionListPage section="info" page={1} />;
}
