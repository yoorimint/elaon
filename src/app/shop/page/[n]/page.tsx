import SectionListPage, { pageFromParam, sectionListMetadata } from "@/components/SectionListPage";

// 쇼핑 목록 2페이지부터 (/shop/page/2 …). 1·없는 페이지는 404. 화면은 src/components/SectionListPage.tsx
// 처음 방문 때 만들고 1시간 캐시 (발행 때 revalidateSection 이 같이 새로 만든다)
export const revalidate = 3600;
export const dynamicParams = true;
// 빈 배열 = 빌드 때는 안 만들고 첫 요청 때 만들어 캐시 (ISR)
export function generateStaticParams() {
  return [];
}

type Props = { params: { n: string } };

export function generateMetadata({ params }: Props) {
  return sectionListMetadata("shop", pageFromParam(params.n));
}

export default function Page({ params }: Props) {
  return <SectionListPage section="shop" page={pageFromParam(params.n)} />;
}
