// GET /api/admin/crawlers — 관리자 "검색 로봇 방문" 카드 (src/components/AdminCrawlerCard.tsx) 가 부른다.
// 관리자 접속 토큰(Authorization: Bearer …)만 — 아니면 403. ?fresh=1 이면 10분 캐시 무시.
// 내용·계산은 src/lib/crawler-report.ts.

import type { NextRequest } from "next/server";
import { defaultCrawlerApiDeps, handleCrawlerRequest } from "@/lib/crawler-report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export function GET(req: NextRequest) {
  return handleCrawlerRequest(req, defaultCrawlerApiDeps());
}
