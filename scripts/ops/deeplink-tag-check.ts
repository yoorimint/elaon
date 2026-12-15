// 파트너스 링크 추적 코드 점검 (운영 점검 '링크점검' — .github/workflows/ops-check.yml) — 읽기 전용, 저장 안 함.
// 글 맞춤 상품 카드 작업(scripts/shop/post-cards.ts)과 같은 방법으로 딥링크를 받아, 같은 검사(checkPartnerLink)를 돌린다.
// 링크는 열지 않는다(가짜 클릭 방지). 로그에는 추적 코드·검사 결과·공개 단축 링크만.

import { createCoupangClient } from "@/lib/coupang-api";
import { productUrlOf } from "@/lib/coupang-api-core";
import { loadSecrets } from "../shop/db";
import { checkPartnerLink } from "../shop/post-cards-core";

const PRODUCT_ID = "1758732885"; // 무선마우스 글 카드 상품 (그리디파머스 가죽 마우스패드)

async function main() {
  const s = await loadSecrets();
  const accessKey = (s.COUPANG_ACCESS_KEY ?? "").trim();
  const secretKey = (s.COUPANG_SECRET_KEY ?? "").trim();
  if (!accessKey || !secretKey) return console.log("쿠팡 키 미등록");
  const url = productUrlOf(PRODUCT_ID);
  const link = (await createCoupangClient({ loadKeys: async () => ({ accessKey, secretKey }) }).deeplink([url])).get(url);
  const tag = link?.landingUrl ? new URL(link.landingUrl).searchParams.get("lptag") : null;
  console.log(`단축 링크: ${link?.shortenUrl ?? "없음"} / landingUrl 추적 코드: ${tag ?? "없음"}`);
  const r = checkPartnerLink(link);
  console.log(r.ok ? "✅ 카드 작업 링크 검사 통과" : `❌ 카드 작업 링크 검사 실패: ${r.reason}`);
}

main().catch((e) => console.log(`점검 실패: ${e instanceof Error ? e.message : String(e)}`));
