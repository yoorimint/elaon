// AI 키 점검 (운영 점검 '키점검' — .github/workflows/ops-check.yml) — 읽기 전용, 결과 저장 안 함.
// 관리자 화면에 저장한 Gemini·Claude 키가 실제로 글을 만들 수 있는지 짧은 질문 한 번씩.
// Gemini 는 관리자 화면 키가 없으면 GitHub Secrets 키를 대신 쓴다 (scripts/shop/check-keys.ts 와 같은 규칙).
// 로그가 공개라 키 값은 찍지 않는다 (오류 문구에 섞여도 가림).

import { loadSecrets } from "../shop/db";
import { checkClaude, claudeGenerate } from "../shop/providers/claude";
import { checkGemini, geminiGenerate } from "../shop/providers/gemini";
import type { Secrets } from "../shop/providers/types";
import { generate } from "../shop/providers/llm";
import { KEYWORD_SCHEMA, keywordPrompt, parseKeywordAnswer } from "../shop/post-cards-core";

const PROMPT = "숫자 1 만 답하세요.";

function scrub(msg: string, secrets: Secrets): string {
  let out = msg;
  for (const v of Object.values(secrets)) if (v && v.length >= 6) out = out.split(v).join("***");
  return out.slice(0, 200);
}

async function tryGenerate(label: string, secrets: Secrets, run: () => Promise<{ text: string; model?: string }>) {
  try {
    const r = await run();
    console.log(`✅ ${label} 글 만들기: 정상 (모델 ${r.model ?? "?"}, 답 ${JSON.stringify(r.text.trim().slice(0, 10))})`);
  } catch (e) {
    console.log(`❌ ${label} 글 만들기: ${scrub(e instanceof Error ? e.message : String(e), secrets)}`);
  }
}

async function main() {
  const secrets = await loadSecrets();
  const geminiSource = secrets.GEMINI_API_KEY ? "관리자 화면 키" : process.env.GEMINI_API_KEY ? "GitHub Secrets 키" : "없음";
  if (!secrets.GEMINI_API_KEY && process.env.GEMINI_API_KEY) secrets.GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  console.log(`Gemini 키: ${geminiSource} / Claude 키: ${secrets.ANTHROPIC_API_KEY ? "관리자 화면 키" : "없음"}`);

  const g = await checkGemini(secrets);
  console.log(`${g.ok ? "✅" : "❌"} Gemini 연결: ${scrub(g.message, secrets)}`);
  if (g.ok) await tryGenerate("Gemini", secrets, () => geminiGenerate(secrets, PROMPT, { maxOutputTokens: 20 }));

  const c = await checkClaude(secrets);
  console.log(`${c.ok ? "✅" : "❌"} Claude 연결: ${scrub(c.message, secrets)}`);
  if (c.ok) await tryGenerate("Claude", secrets, () => claudeGenerate(secrets, PROMPT, { maxOutputTokens: 20 }));

  await cardAiTrial(secrets);
}

// 상품 카드 AI 실전 시험: 매시 카드 고르기(scripts/shop/post-cards-run.ts)와 같은 호출 조건으로 테스트 글 하나의 검색어를 묻는다.
// 글·카드는 만들지도 저장하지도 않는다. 모델별 실패 사유는 providers 가 "↪ … 실패" 줄로 찍는다.
// 12/16: 후드 필터 글 첫 시도가 350초 걸리고 "다음에 다시"로 끝나 원인을 보려고 추가.
const TRIAL_TITLE = "주방 후드 필터 기름때 청소, 금속망을 빼서 씻고 말리는 순서";
const TRIAL_EXCERPT =
  "주방 후드 아래 금속망에 기름때가 끼었다면, 후드를 식히고 전원을 차단한 뒤 망을 빼세요. 설명서에서 손세척을 허용한 기름망은 중성 주방세제로 씻고, 망과 테두리까지 완전히 말려 다시 끼워요.";

async function cardAiTrial(secrets: Secrets) {
  console.log("--- 상품 카드 AI 실전 시험 (카드 고르기와 같은 조건: 강한 모델만·호출당 60초, 테스트 글 — 저장 안 함)");
  const t0 = Date.now();
  try {
    const r = await generate(secrets, keywordPrompt(TRIAL_TITLE, TRIAL_EXCERPT), {
      jsonSchema: KEYWORD_SCHEMA,
      maxOutputTokens: 1024,
      strongOnly: true,
      timeoutMs: 60_000,
    });
    const ans = parseKeywordAnswer(r.text);
    const sec = Math.round((Date.now() - t0) / 1000);
    console.log(`${ans ? "✅" : "❌"} 카드 검색어: ${ans ? JSON.stringify(ans.keyword) : "응답 모양이 틀림"} (모델 ${r.model ?? "?"}, ${sec}초)`);
  } catch (e) {
    const sec = Math.round((Date.now() - t0) / 1000);
    console.log(`❌ 카드 검색어 실패 (${sec}초): ${scrub(e instanceof Error ? e.message : String(e), secrets)}`);
  }
}

main().catch((e) => {
  console.log(`점검 실패: ${e instanceof Error ? e.message : String(e)}`);
});
