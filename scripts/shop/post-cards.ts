// 글 맞춤 상품 카드 고르기 — GitHub Actions "shop post cards" 용 실행 파일 (수동·작업 브랜치 점검 파일 push).
// 15분마다 예약은 서버 crontab 이 한다 (scripts/server/post-cards-cron.sh → /api/shop/post-cards). 실제 일은 post-cards-run.ts.
// 지정 검색어: 워크플로가 요청 파일(.github/post-cards-request)을 POST_CARD_FORCE 로 넘긴다 (push 때만).
// 필요: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. 저장소가 공개라 로그도 공개 — 키·글 본문은 찍지 않는다.

import { createClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/lib/notion-sync-store";
import { requestShopRevalidate } from "@/lib/revalidate-signature";
import { loadSecrets } from "./db";
import { SECTION, runPostCards } from "./post-cards-run";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 필요");
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const result = await runPostCards({
    sb,
    forcedText: process.env.POST_CARD_FORCE,
    log: (line) => console.log(line),
    async loadSecrets() {
      const secrets = await loadSecrets();
      if (!secrets.GEMINI_API_KEY && process.env.GEMINI_API_KEY) secrets.GEMINI_API_KEY = process.env.GEMINI_API_KEY;
      return secrets;
    },
    revalidate: (slugs) => requestShopRevalidate(key, slugs, { siteUrl: SITE_URL, section: SECTION }),
  });
  if (result.failed) process.exit(1);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
