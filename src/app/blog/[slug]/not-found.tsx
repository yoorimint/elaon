import { PostNotFound } from "@/components/PostNotFound";

// 블로그 글 주소의 404 화면: 초안이면 미리보기, 없으면 "찾을 수 없음" (src/components/PostNotFound.tsx)
export default function NotFound() {
  return <PostNotFound section="blog" />;
}
