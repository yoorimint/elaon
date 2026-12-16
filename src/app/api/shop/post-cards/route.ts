// POST /api/shop/post-cards — 생활정보 글 맞춤 상품 카드 고르기 1회 (scripts/shop/post-cards-run.ts).
// 서버 crontab 이 15분마다(11·26·41·56분) 부른다 (scripts/server/post-cards-cron.sh, 배포가 설치).
// GitHub 예약 실행이 한 번도 돌지 않아(2026-12-15 확인) 노션 동기화와 같은 방식으로 옮겼다.
// 인증: 노션 예약 실행과 같은 비밀값 헤더 (x-notion-cron-secret = shop_secrets.NOTION_CRON_SECRET). 관리자 버튼 경로는 없다.
// 응답: 결과 한 줄(summary)과 글별 기록(lines — 글 주소·검색어·상품 번호만, 키·본문 없음). 서버 cron 기록에는 summary 만 남긴다.

import { NextRequest, NextResponse } from "next/server";
import { CRON_SECRET_HEADER, verifyCronSecret } from "@/lib/notion-sync-store";
import { revalidateSection } from "@/lib/shop-revalidate";
import { createServiceClient } from "@/lib/supabase-server";
import { SECTION, runPostCards } from "../../../../../scripts/shop/post-cards-run";
import type { SecretName, Secrets } from "../../../../../scripts/shop/providers/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 한 서버 프로세스 안에서 겹쳐 돌지 않게 (쿠팡 검색 시간당 한도 — cron 쪽 flock 과 이중 안전장치)
let running = false;

export async function POST(req: NextRequest) {
  let sb;
  try {
    sb = createServiceClient();
  } catch {
    return NextResponse.json({ error: "서버에 SUPABASE_SERVICE_ROLE_KEY 환경변수가 없어요" }, { status: 500 });
  }
  if (!(await verifyCronSecret(sb, req.headers.get(CRON_SECRET_HEADER)))) {
    return NextResponse.json({ error: "예약 실행 비밀값이 맞지 않아요" }, { status: 403 });
  }
  if (running) return NextResponse.json({ error: "이미 실행 중 — 이번 요청은 건너뜀" }, { status: 409 });

  running = true;
  const lines: string[] = [];
  try {
    const result = await runPostCards({
      sb,
      log: (line) => lines.push(line),
      async loadSecrets() {
        const { data, error } = await sb.from("shop_secrets").select("name,value");
        if (error) throw new Error(`shop_secrets 읽기 실패: ${error.message}`);
        const out: Secrets = {};
        for (const row of (data ?? []) as { name: SecretName; value: string }[]) out[row.name] = row.value;
        return out;
      },
      async revalidate(slugs) {
        revalidateSection(SECTION, slugs);
        return `화면 갱신: ${slugs.length}편 완료`;
      },
    });
    return NextResponse.json({ ok: !result.failed, summary: result.summary, lines }, { status: result.failed ? 500 : 200 });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ ok: false, summary: `실패: ${message}`.slice(0, 200), lines }, { status: 500 });
  } finally {
    running = false;
  }
}
