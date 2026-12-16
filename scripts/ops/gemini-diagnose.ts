// Gemini flash 실패 원인 진단 (읽기 전용, 저장 없음) — 운영 점검 커밋 메시지에 '제미나이진단'.
// 12/16 상품 카드 AI 시험에서 flash 가 "60초 지연·503·빈 응답"으로 실패했는데, 기존 기록에는 결과만 있고
// 원인(응답이 끝난 이유 finishReason, 생각에 쓴 토큰 thoughtsTokenCount)이 없어서 추가했다.
// 카드 고르기와 같은 요청(buildBody)을 모델마다 재시도 없이 한 번씩 보내고, 두 가지 조건을 비교한다:
//   A. 현재 카드 설정 (출력 한도 1024, 생각 low) — 대기는 150초까지 늘려 "오래 기다리면 오는지" 본다
//   B. 출력 한도만 8192 — 빈 응답이 "생각이 출력 한도를 다 써서"인지 본다
import { loadSecrets } from "../shop/db";
import { GEMINI_HOST, buildBody, resolveGeminiModels } from "../shop/providers/gemini";
import { CARD_AI_OPTIONS, KEYWORD_SCHEMA, keywordPrompt } from "../shop/post-cards-core";

const WAIT_MS = 150_000;
const TITLE = "주방 후드 필터 기름때 청소, 금속망을 빼서 씻고 말리는 순서";
const EXCERPT =
  "주방 후드 아래 금속망에 기름때가 끼었다면, 후드를 식히고 전원을 차단한 뒤 망을 빼세요. 설명서에서 손세척을 허용한 기름망은 중성 주방세제로 씻고, 망과 테두리까지 완전히 말려 다시 끼워요.";

const CONDITIONS = [
  { label: "A 현재(한도 1024)", maxOutputTokens: CARD_AI_OPTIONS.maxOutputTokens },
  { label: "B 한도 8192", maxOutputTokens: 8192 },
];

type Usage = { promptTokenCount?: number; thoughtsTokenCount?: number; candidatesTokenCount?: number };
type Resp = {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
  usageMetadata?: Usage;
  promptFeedback?: { blockReason?: string };
};

async function once(key: string, model: string, maxOutputTokens: number): Promise<string> {
  const body = buildBody(keywordPrompt(TITLE, EXCERPT), { maxOutputTokens, jsonSchema: KEYWORD_SCHEMA }, true);
  const t0 = Date.now();
  const secs = () => `${Math.round((Date.now() - t0) / 1000)}초`;
  try {
    const res = await fetch(`${GEMINI_HOST}/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(WAIT_MS),
    });
    if (!res.ok) {
      const text = (await res.text()).replaceAll(key, "***").replace(/\s+/g, " ").slice(0, 200);
      return `HTTP ${res.status} ${secs()} — ${text}`;
    }
    const j = (await res.json()) as Resp;
    const c = j.candidates?.[0];
    const out = (c?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
    const u = j.usageMetadata ?? {};
    return [
      `200 ${secs()}`,
      `끝난 이유 ${c?.finishReason ?? "(없음)"}${j.promptFeedback?.blockReason ? ` 차단 ${j.promptFeedback.blockReason}` : ""}`,
      `토큰 입력 ${u.promptTokenCount ?? "?"} · 생각 ${u.thoughtsTokenCount ?? 0} · 답 ${u.candidatesTokenCount ?? 0}`,
      out ? `답 ${out.length}자` : "답 비어 있음",
    ].join(" | ");
  } catch (e) {
    const err = e as Error;
    return err.name === "TimeoutError" ? `${WAIT_MS / 1000}초 넘게 응답 없음` : `네트워크 오류 ${err.message} ${secs()}`;
  }
}

async function main() {
  const secrets = await loadSecrets();
  const key = secrets.GEMINI_API_KEY;
  if (!key) throw new Error("Gemini 키 미등록");
  const models = await resolveGeminiModels(secrets);
  // flash 전부 + 비교용 lite 하나 (모델끼리는 동시에, 한 모델 안의 조건은 차례로 → 10분 안에 끝나게)
  const targets = [...models.filter((m) => !m.endsWith("-lite")), ...models.filter((m) => m.endsWith("-lite")).slice(0, 1)];
  console.log(`진단 대상: ${targets.join(", ")} (재시도 없음, 대기 ${WAIT_MS / 1000}초)`);
  const results = await Promise.all(
    targets.map(async (model) => {
      const lines: string[] = [];
      for (const c of CONDITIONS) lines.push(`  ${c.label}: ${await once(key, model, c.maxOutputTokens)}`);
      return `${model}\n${lines.join("\n")}`;
    }),
  );
  console.log(results.join("\n"));
}

main().catch((e) => console.log(`진단 실패: ${e instanceof Error ? e.message : String(e)}`));
