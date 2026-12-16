import type { MetadataRoute } from "next";
import { createServerClient } from "@/lib/supabase-server";
import { PICK_CATEGORIES, listHubs } from "@/lib/picks";
import {
  categoryUpdatedAt,
  checklistsUpdatedAt,
  comparisonsUpdatedAt,
  hubUpdatedAt,
  picksHomeUpdatedAt,
} from "@/lib/picks-dates";
import { CHECKLISTS } from "@/lib/checklists";
import { COMPARISONS } from "@/lib/comparisons";
import { POST_SECTIONS, SECTION_META, sectionPostPath, type PostSection } from "@/lib/post-section";
import { fetchPublishedSlugs } from "@/lib/shop-posts-public";

const SITE = "https://www.eloan.kr";

// 1시간마다 다시 만든다 (RSS 와 같은 주기). 2026-11-18: 이 값이 없어서 빌드 때 한 번 만든 사이트맵이 배포 전까지 그대로였다
// — 발행 때 부르는 revalidatePath("/sitemap.xml") 만으로는 새 글이 들어가지 않았음(실제 확인: 쇼핑 목록 9편, 사이트맵 7편).
export const revalidate = 3600;

// Next.js App Router 가 /sitemap.xml 엔드포인트를 자동 생성.
// 네이버 서치어드바이저 / 구글 Search Console 에서 이 URL 을 제출하면 된다.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    // 유입 대부분이 주소모음(/picks) — 홈 다음 우선순위.
    // 주소모음은 내장 데이터라 실제 수정일을 안다 → now 대신 그 날짜 (src/lib/picks-dates.ts)
    { url: `${SITE}/picks`, lastModified: new Date(picksHomeUpdatedAt()), changeFrequency: "weekly", priority: 0.9 },
    ...PICK_CATEGORIES.map((c) => ({
      url: `${SITE}/picks/${c.slug}`,
      lastModified: new Date(categoryUpdatedAt(c)),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...listHubs().map((e) => ({
      url: `${SITE}/picks/${e.categorySlug}/${e.hubSlug}`,
      lastModified: new Date(hubUpdatedAt(e.item)),
      changeFrequency: "weekly" as const,
      priority: 0.65,
    })),
    { url: `${SITE}/picks/checklist`, lastModified: new Date(checklistsUpdatedAt()), changeFrequency: "weekly" as const, priority: 0.75 },
    ...CHECKLISTS.map((c) => ({
      url: `${SITE}/picks/checklist/${c.slug}`,
      lastModified: new Date(c.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    { url: `${SITE}/picks/vs`, lastModified: new Date(comparisonsUpdatedAt()), changeFrequency: "weekly" as const, priority: 0.75 },
    ...COMPARISONS.map((c) => ({
      url: `${SITE}/picks/vs/${c.slug}`,
      lastModified: new Date(c.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];

  // 쇼핑·생활정보·블로그 글도 색인에 노출 (주식·코인 도구, 커뮤니티는 2026-11 제거 → 410: src/lib/removed-routes.mjs).
  // 섹션마다 따로 조회 — 한 테이블이라 섹션 조건(src/lib/post-section.ts)이 없으면 글이 다른 주소로 섞인다.
  // 섹션 하나가 실패해도 나머지는 그대로 (sitemap 자체가 깨지지 않게)
  try {
    const sb = createServerClient();
    const sectionRoutes = async (section: PostSection): Promise<MetadataRoute.Sitemap> => {
      const posts = await fetchPublishedSlugs(sb, section, 1000).catch(() => []);
      return [
        { url: `${SITE}${SECTION_META[section].path}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.8 },
        ...posts.map((p) => ({
          url: `${SITE}${sectionPostPath(section, p.slug)}`,
          lastModified: new Date(p.updated_at), // 실제 수정 시각
          changeFrequency: "monthly" as const,
          priority: 0.6,
        })),
      ];
    };
    // 섹션 순서 그대로 (쇼핑 → 생활정보 → 블로그 — POST_SECTIONS)
    const perSection = await Promise.all(POST_SECTIONS.map(sectionRoutes));
    return [...staticRoutes, ...perSection.flat()];
  } catch {
    // DB 연결 자체가 안 되면 정적 경로만이라도 반환
    return staticRoutes;
  }
}
