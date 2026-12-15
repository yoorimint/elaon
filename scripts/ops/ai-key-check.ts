// AI 키 점검 (운영 점검 '키점검' — .github/workflows/ops-check.yml) — 읽기 전용, 결과 저장 안 함.
// 관리자 화면에 저장한 Gemini·Claude 키가 실제로 글을 만들 수 있는지 짧은 질문 한 번씩.
// Gemini 는 관리자 화면 키가 없으면 GitHub Secrets 키를 대신 쓴다 (scripts/shop/check-keys.ts 와 같은 규칙).
// 로그가 공개라 키 값은 찍지 않는다 (오류 문구에 섞여도 가림).

import { loadSecrets } from "../shop/db";
import { checkClaude, claudeGenerate } from "../shop/providers/claude";
import { checkGemini, geminiGenerate } from "../shop/providers/gemini";
import type { Secrets } from "../shop/providers/types";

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
}

main().catch((e) => {
  console.log(`점검 실패: ${e instanceof Error ? e.message : String(e)}`);
});
