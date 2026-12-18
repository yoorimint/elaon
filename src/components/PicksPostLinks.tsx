// 주소모음 모든 페이지 아래의 글 링크 (쇼핑 글·생활글 — 나누는 규칙은 src/lib/post-links.ts)
// 검색 로봇과 방문자가 주소모음에서 글로 넘어갈 길. 글이 없거나 DB 를 못 읽으면 그 묶음은 안 보인다.

import Link from "next/link";
import { PICKS_POST_LINK_GROUPS, pickPostLinks, picksPageIndex } from "@/lib/post-links";
import { SECTION_META, sectionPostPath } from "@/lib/post-section";
import { listPostLinkPool } from "@/lib/shop-posts-server";

/** path = 이 페이지 주소 (예: "/picks/ai/chatgpt") */
export async function PicksPostLinks({ path }: { path: string }) {
  const pageIndex = picksPageIndex(path);
  const groups = await Promise.all(
    PICKS_POST_LINK_GROUPS.map(async (g) => ({
      ...g,
      posts: pickPostLinks(await listPostLinkPool(g.section).catch(() => []), pageIndex, g.count),
    })),
  );
  const shown = groups.filter((g) => g.posts.length > 0);
  if (shown.length === 0) return null;
  return (
    <section className="mt-10 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-6">
      {shown.map((g) => (
        <div key={g.section}>
          <div className="flex items-center justify-between">
            <h2 className="font-bold">{g.heading}</h2>
            <Link href={SECTION_META[g.section].path} className="text-sm text-brand hover:underline">
              전체 보기 ›
            </Link>
          </div>
          <ul className="mt-3 space-y-2">
            {g.posts.map((p) => (
              <li key={p.slug}>
                <Link href={sectionPostPath(g.section, p.slug)} className="block text-sm hover:underline">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
