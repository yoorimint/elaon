import SectionPostPage, { sectionPostMetadata } from "@/components/SectionPostPage";

// 블로그 글 화면 (노션 "블로그 글" → /blog/<slug>). 화면·404·하단 바는 생활정보 글과 공용 src/components/SectionPostPage.tsx.
// 캐시는 생활정보 글 화면과 같다: 첫 방문 때 만들어 하루 캐시, 발행·수정·내림 때 노션 동기화가 바로 새로 만든다 (revalidateSection).
export const revalidate = 86400;
export function generateStaticParams(): { slug: string }[] {
  return [];
}

type Props = { params: { slug: string } };

export function generateMetadata({ params }: Props) {
  return sectionPostMetadata(params.slug, "blog");
}

export default function BlogPostPage({ params }: Props) {
  return <SectionPostPage slug={params.slug} section="blog" />;
}
