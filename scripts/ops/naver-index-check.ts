// 네이버 웹문서 색인 확인 (읽기 전용) — 운영 점검 커밋 메시지에 '네이버색인'.
// 12/18: 사장님이 생활정보 글 제목으로 네이버 검색했는데 안 나온다고 해서 추가. 공식 검색 API 만 쓴다 (화면 긁기 없음).
//  1) 섹션별(생활정보·쇼핑·블로그): 글 "제목 그대로" 웹문서(webkr) 검색 → 결과 100개 안에 우리 주소가 있는 글 수
//  0) 섹션 목록 페이지(/shop·/info·/blog)가 네이버에 있나 — 비교용으로 /picks 도. --lists-only 면 이것만
//  2) "eloan.kr" 검색에 잡힌 우리 주소를 경로별로 셈 (네이버가 우리 사이트의 어떤 페이지를 갖고 있나)
// 공개 로그라 글 제목·주소·검색 결과 주소만 찍는다.
import { createClient } from "@supabase/supabase-js";
import { whereSection, type PostSection } from "@/lib/post-section";
import { loadSecrets } from "../shop/db";
import { naverSearch, type NaverSearchType } from "../shop/providers/naver";
import type { Secrets } from "../shop/providers/types";

const SITE_HOST = "eloan.kr";
const RESULTS = 100; // webkr 한 번에 받을 수 있는 최대
const PAUSE_MS = 300; // API 초당 호출 제한을 넘지 않게
const SECTIONS: PostSection[] = ["info", "shop", "blog"];
const pause = () => new Promise((r) => setTimeout(r, PAUSE_MS));

type Post = { slug: string; title: string; published_at: string };

async function search(secrets: Secrets, type: NaverSearchType, query: string, n = RESULTS) {
  const items = await naverSearch(secrets, type, query, n);
  await pause();
  return items;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 필요");
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const secrets = await loadSecrets();

  // 0) 섹션 목록 페이지: 그 페이지 제목으로 검색해 그 주소(끝이 /섹션)가 있는지
  const LIST_PAGES: [string, string][] = [
    ["/picks", "주소모음 — AI·정부지원금·무료리소스·코인 도구 디렉토리"],
    ["/shop", "쇼핑 — 실사용 후기로 살펴본 인기 제품"],
    ["/info", "생활정보 — 알아 두면 쓸모 있는 생활 정보"],
    ["/blog", "블로그 — 직접 겪고 쓴 이야기"],
  ];
  console.log("섹션 목록 페이지 (제목 검색 → 그 주소가 있나):");
  for (const [path, title] of LIST_PAGES) {
    const items = [...(await search(secrets, "webkr", title)), ...(await search(secrets, "webkr", `eloan ${path.slice(1)}`))];
    const hit = items.some((i) => new URL(i.link).host.endsWith(SITE_HOST) && new URL(i.link).pathname.replace(/\/$/, "") === path);
    console.log(`   ${hit ? "✅ 있음" : "❌ 없음"} ${path}`);
  }
  // --paths=/a,/b : 그 페이지 제목(실제 화면의 <title>)으로 검색해 그 주소가 있는지 — 새로 만든 주소모음 등 비교용
  const extra = process.argv.find((a) => a.startsWith("--paths="))?.slice("--paths=".length).split(",").filter(Boolean) ?? [];
  for (const path of extra) {
    const html = await (await fetch(`https://www.${SITE_HOST}${path}`)).text();
    const title = /<title>([^<]*)<\/title>/.exec(html)?.[1]?.replace(/&amp;/g, "&") ?? path;
    const hit = (await search(secrets, "webkr", title)).some((i) => i.link.includes(`${SITE_HOST}${path}`));
    console.log(`   ${hit ? "✅ 있음" : "❌ 없음"} ${path} (${title.slice(0, 30)})`);
  }
  if (process.argv.includes("--lists-only")) return;

  // 1) 섹션별 제목 검색
  // 그 글 주소 자체가 결과에 있는지 (12/18: eloan.kr 이면 무엇이든 세다가, 주소모음 옆 "최신 글" 목록에 제목이 있는
  // 다른 페이지를 그 글로 잘못 센 적이 있다)
  const isPost = (link: string, section: PostSection, slug: string) => link.includes(`${SITE_HOST}/${section}/${slug}`);
  for (const section of SECTIONS) {
    const { data, error } = await whereSection(sb.from("shop_posts").select("slug,title,published_at").eq("status", "published"), section)
      .order("published_at", { ascending: true })
      .limit(500);
    if (error) throw new Error(`${section} 글 목록 읽기 실패: ${error.message}`);
    const posts = (data ?? []) as Post[];
    // 제목만으로 안 나오면 "제목 + eloan"으로 한 번 더: 나오면 색인은 됐는데 순위가 100위 밖, 그래도 없으면 색인이 안 된 것으로 본다
    const ranked: string[] = [];
    const indexedOnly: string[] = [];
    const missing: string[] = [];
    const blogOnly: string[] = [];
    for (const p of posts) {
      const line = `${p.published_at.slice(0, 10)} | ${p.title}`;
      const items = await search(secrets, "webkr", p.title);
      const rank = items.findIndex((i) => isPost(i.link, section, p.slug));
      // 처음 몇 편은 위 3개 결과 주소도 — 같은 글이 다른 곳(노션 공개 페이지 등)에 먼저 올라가 있는지 보려고
      if (rank < 0 && missing.length < 3) console.log(`   (${p.title.slice(0, 20)}… 위 3개: ${items.slice(0, 3).map((i) => new URL(i.link).host).join(", ")})`);
      if (rank >= 0) {
        ranked.push(`   ✅ ${rank + 1}위 | ${line}`);
        continue;
      }
      const withBrand = (await search(secrets, "webkr", `${p.title} eloan`)).some((i) => isPost(i.link, section, p.slug));
      // 웹문서가 아니라 블로그 칸(외부 블로그 포함)으로 분류됐을 수도 있어 블로그 검색도 본다 (BlogPosting 구조화 데이터)
      const inBlog = !withBrand && (await search(secrets, "blog", p.title)).some((i) => isPost(i.link, section, p.slug));
      if (inBlog) blogOnly.push(`   📝 블로그 칸 | ${line}`);
      else (withBrand ? indexedOnly : missing).push(`   ${withBrand ? "🔸" : "❌"} ${line}`);
    }
    console.log(
      `[${section}] ${posts.length}편: 제목 검색 100위 안 ${ranked.length} · 색인은 됐지만 100위 밖 ${indexedOnly.length} · 블로그 칸에만 ${blogOnly.length} · 색인 안 됨 ${missing.length}`,
    );
    [...ranked, ...indexedOnly, ...blogOnly].slice(0, 15).forEach((h) => console.log(h));
    missing.slice(0, 5).forEach((h) => console.log(h));
  }

  // 2) 네이버가 가진 우리 페이지 (경로별)
  const any = await search(secrets, "webkr", SITE_HOST);
  const ours = any.filter((i) => i.link.includes(SITE_HOST)).map((i) => new URL(i.link).pathname);
  const byPath = new Map<string, number>();
  for (const p of ours) {
    const top = "/" + (p.split("/")[1] ?? "");
    byPath.set(top, (byPath.get(top) ?? 0) + 1);
  }
  console.log(`\n"${SITE_HOST}" 웹문서 검색 → 우리 주소 ${ours.length}개: ${[...byPath].map(([k, v]) => `${k} ${v}개`).join(", ")}`);
  ours.filter((p) => !p.startsWith("/picks")).forEach((p) => console.log(`   ${p}`));
}

main().catch((e) => console.log(`네이버 색인 확인 실패: ${e instanceof Error ? e.message : String(e)}`));
