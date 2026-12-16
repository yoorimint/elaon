// Gemini API (Google AI Studio 키).

import { recordUsage } from "../usage";
import { MISSING, describeError, type CheckResult, type Secrets } from "./types";

export const GEMINI_HOST = "https://generativelanguage.googleapis.com/v1beta";
const HOST = GEMINI_HOST;

export async function checkGemini(secrets: Secrets): Promise<CheckResult> {
  const key = secrets.GEMINI_API_KEY;
  if (!key) return MISSING;
  try {
    // 모델 목록 조회 — 토큰을 쓰지 않는 호출
    const res = await fetch(`${HOST}/models?pageSize=1&key=${encodeURIComponent(key)}`);
    if (!res.ok) throw new Error(await describeError(res));
    return { ok: true, message: "정상" };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) };
  }
}

// ---------- 글 생성용 ----------
//
// 모델 선택: 구글이 구모델을 수시로 종료·제한하므로 이름을 고정하지 않는다.
//  1) 키로 쓸 수 있는 모델 목록에서 정식 "gemini-X.Y-flash" 를 최신순으로,
//     그 다음 "gemini-X.Y-flash-lite" 를 최신순으로 후보에 올린다.
//  2) 후보가 404(종료)·429(할당량)·503(과부하)로 거부하면 다음 후보로 넘어간다.
//     단 호출하는 쪽이 대신할 모델(Claude)을 갖고 있으면(stopOnOverload) 503·응답 지연에서
//     기다리지 않고 바로 GeminiOverloadedError 로 넘긴다 — 무료 Gemini 가 바쁠 때 모델마다 몇 분씩 낭비하지 않게.
//  3) 성공한 모델을 기억해 다음 호출부터 먼저 쓴다.
// 특정 모델을 강제하려면 환경변수 GEMINI_MODEL.

const DEFAULT_CANDIDATES = ["gemini-3.5-flash", "gemini-3.5-flash-lite"];
// 목록에는 나오지만 실제로는 못 쓰는 모델 → 후보에서 뺀다 (매 호출 404 로 한 번씩 헛걸음하지 않게).
// 12/16 진단: gemini-2.5-flash 는 "no longer available to new users" 404.
const RETIRED_MODELS = new Set(["gemini-2.5-flash"]);
const MAX_RETRY_WAIT_MS = 60_000; // "N초 후 재시도" 안내를 따를 최대 대기
const RETRIES_PER_MODEL = 2;
const OVERLOAD_WAITS_MS = [15_000, 30_000]; // 503 "high demand"(일시적) 재시도 간격 (대신할 모델이 없을 때만)
// 응답이 이보다 늦으면 끊고 다음 모델로 (Node 기본 5분 끊김 방지).
// 글 작성·분석·검수처럼 출력이 긴 호출은 정상이어도 1~2분 걸려 넉넉히 둔다.
const REQUEST_TIMEOUT_MS = 150_000;
// 출력 한도가 작은(짧은 답만 받는) 호출은 60초면 충분하다. 넘으면 멈춘 것으로 본다
// (run #16: 짧은 목록 호출에서 150초 낭비 → discover 는 60초로 지정했고, 한자 교정 같은 다른 짧은 호출도 같은 기준).
const SHORT_REQUEST_TIMEOUT_MS = 60_000;
const SHORT_OUTPUT_TOKENS = 4096;

function timeoutFor(opts: GeminiOptions): number {
  if (opts.timeoutMs) return opts.timeoutMs;
  return (opts.maxOutputTokens ?? Infinity) <= SHORT_OUTPUT_TOKENS ? SHORT_REQUEST_TIMEOUT_MS : REQUEST_TIMEOUT_MS;
}

// ---------- 실행(프로세스) 단위 상태 ----------
let candidates: string[] | null = null; // 후보 모델 (성공한 모델이 맨 앞)
const unavailable = new Set<string>(); // 이번 실행에서 일일 한도·종료·지연으로 막힌 모델 (다시 시도하지 않음)
let overloadCount = 0; // 이번 실행에서 503(과부하)·응답 지연이 난 횟수

/** 이번 실행에서 Gemini 과부하(503·응답 지연)가 난 횟수 */
export function geminiOverloads(): number {
  return overloadCount;
}

/** 실행 단위 상태 초기화 (테스트끼리 상태가 섞이지 않게) */
export function resetGeminiRunState(): void {
  candidates = null;
  unavailable.clear();
  overloadCount = 0;
}

export type ModelInfo = { name?: string; supportedGenerationMethods?: string[] };

// "models/gemini-3.8-flash" → { v:[3,8], lite:false }. preview·exp·pro·날짜 변형은 제외
function parseFlash(name: string): { v: number[]; lite: boolean } | null {
  const m = /^models\/gemini-(\d+(?:\.\d+)*)-flash(-lite)?$/.exec(name);
  return m ? { v: m[1].split(".").map(Number), lite: !!m[2] } : null;
}

function compareVersion(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/** 모델 목록 → 후보 순서: 정식 flash 최신순 → flash-lite 최신순. 종료된 모델(RETIRED_MODELS)은 뺀다 */
export function pickCandidates(models: ModelInfo[]): string[] {
  const found: { id: string; v: number[]; lite: boolean }[] = [];
  for (const m of models) {
    if (!m.name || !m.supportedGenerationMethods?.includes("generateContent")) continue;
    const f = parseFlash(m.name);
    const id = m.name.slice("models/".length);
    if (f && !RETIRED_MODELS.has(id)) found.push({ id, ...f });
  }
  found.sort((a, b) => Number(a.lite) - Number(b.lite) || compareVersion(b.v, a.v));
  return found.map((f) => f.id);
}

export async function resolveGeminiModels(secrets: Secrets): Promise<string[]> {
  if (process.env.GEMINI_MODEL) return [process.env.GEMINI_MODEL];
  if (candidates) return candidates;
  const key = secrets.GEMINI_API_KEY;
  if (!key) throw new Error("Gemini 키 미등록");

  let listed: ModelInfo[] = [];
  try {
    const res = await fetch(`${HOST}/models?pageSize=1000&key=${encodeURIComponent(key)}`);
    if (res.ok) listed = ((await res.json()) as { models?: ModelInfo[] }).models ?? [];
  } catch {
    // 목록 조회 실패 → 기본 후보 사용
  }
  const picked = pickCandidates(listed);
  candidates = picked.length ? picked : DEFAULT_CANDIDATES;
  console.log(`  (Gemini 후보 모델: ${candidates.join(", ")})`);
  return candidates;
}

// 429 응답의 RetryInfo.retryDelay ("37s") → ms
function retryDelayMs(errText: string): number | null {
  const m = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(errText);
  return m ? Math.ceil(Number(m[1]) * 1000) : null;
}

// 무료 할당량 0 / 일일 한도 → 기다려도 소용없음 (다음 모델로).
// "exceeded your current quota" 문구는 분당 한도에도 붙으므로 그것만으로 판단하지 않는다:
// 분당 한도(PerMinute) 또는 retryDelay 안내가 있으면 잠깐 기다렸다 같은 모델로 재시도.
function isHardQuota(errText: string): boolean {
  if (/limit:\s*0\b|PerDay|per day|daily/i.test(errText)) return true;
  if (/PerMinute|per minute/i.test(errText) || retryDelayMs(errText) !== null) return false;
  return /exceeded your current quota|check your plan and billing/i.test(errText);
}

// 구글 검색 그라운딩은 무료 요금제에서 제공되지 않는다(2026-11 AI Studio 가격표).
// 이 오류가 나면 다른 모델로 넘겨도 똑같으므로 바로 알린다.
export class GroundingUnavailableError extends Error {
  constructor(detail: string) {
    super(`구글 검색 그라운딩 사용 불가 — 무료 요금제 미지원, AI Studio 결제 등록 필요 (${detail.slice(0, 120)})`);
    this.name = "GroundingUnavailableError";
  }
}

export type GeminiOptions = {
  system?: string;
  googleSearch?: boolean; // 구글 검색 그라운딩 (유료 요금제 전용)
  jsonSchema?: Record<string, unknown>; // 표준 JSON Schema(소문자 type). 지정하면 JSON 으로만 응답
  maxOutputTokens?: number;
  // 글 작성·수정·검수처럼 품질이 중요한 호출: flash-lite 는 쓰지 않는다 (없으면 StrongModelUnavailableError)
  strongOnly?: boolean;
  // 응답 대기 한도. 짧은 답만 받는 호출은 줄여서, 멈춘 모델 하나에 실행 시간을 낭비하지 않는다
  // (없으면 maxOutputTokens 로 정함: 4096 이하 60초, 그 외 150초)
  timeoutMs?: number;
};

// 실패했을 때 어떻게 할지 — 호출하는 쪽(llm.ts)이 정한다
export type GeminiPolicy = {
  // 503(과부하)·응답 지연이 한 번이라도 나면 남은 모델을 시도하지 않고 GeminiOverloadedError.
  // 대신할 모델(Claude)이 있을 때만 켠다. 없으면 기다리더라도 다른 Gemini 모델을 끝까지 시도하는 편이 낫다.
  stopOnOverload?: boolean;
};

// stopOnOverload 일 때 Gemini 가 과부하라 남은 모델을 건너뛰었다는 뜻
export class GeminiOverloadedError extends Error {
  constructor(detail: string) {
    super(`Gemini 과부하 — ${detail.slice(0, 300)}`);
    this.name = "GeminiOverloadedError";
  }
}

export type GeminiResult = {
  text: string;
  model: string;
  webSources: { title: string; uri: string }[]; // 그라운딩 출처
};

type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    groundingMetadata?: { groundingChunks?: { web?: { title?: string; uri?: string } }[] };
  }[];
};

// Gemini 3.x generateContent 형식 (AI Studio 문서 기준)
// - JSON 출력: responseMimeType + responseJsonSchema (표준 JSON Schema)
// - temperature/top_p 는 3.x 에서 "deprecated and ignored" → 보내지 않음
// - thinkingLevel "low": 응답 속도 우선 (3.8-flash 는 low/medium/high, lite 는 minimal~high 지원).
//   지원하지 않는 모델이 거부하면 thinking 설정 없이 재시도한다.
export function buildBody(prompt: string, opts: GeminiOptions, withThinking: boolean) {
  const body: Record<string, unknown> = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      maxOutputTokens: opts.maxOutputTokens ?? 16384,
      ...(withThinking ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
      ...(opts.jsonSchema
        ? { responseMimeType: "application/json", responseJsonSchema: opts.jsonSchema }
        : {}),
    },
  };
  if (opts.system) body.systemInstruction = { parts: [{ text: opts.system }] };
  if (opts.googleSearch) body.tools = [{ google_search: {} }];
  return body;
}

// overloaded: 503(과부하)·응답 지연 — 모델 문제가 아니라 Gemini 가 지금 바쁜 것
type Attempt =
  | { ok: true; result: GeminiResult }
  | { ok: false; retryable: boolean; error: string; overloaded?: boolean };

async function callModel(
  key: string,
  model: string,
  prompt: string,
  opts: GeminiOptions,
  policy: GeminiPolicy,
): Promise<Attempt> {
  let lastError = "";
  let withThinking = true;
  for (let attempt = 0; attempt <= RETRIES_PER_MODEL; attempt++) {
    const started = Date.now();
    let res: Response;
    try {
      res = await fetch(`${HOST}/models/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(buildBody(prompt, opts, withThinking)),
        signal: AbortSignal.timeout(timeoutFor(opts)),
      });
    } catch (e) {
      const secs = Math.round((Date.now() - started) / 1000);
      const err = e as Error & { cause?: { code?: string } };
      if (err.name === "TimeoutError" || err.name === "AbortError") {
        // 이 모델이 지금 너무 느림 → 같은 모델을 또 기다리지 않고 다음 후보로
        return { ok: false, retryable: true, overloaded: true, error: `응답 지연 ${secs}초로 중단` };
      }
      lastError = `네트워크 오류(${err.cause?.code ?? err.message}) ${secs}초`;
      if (attempt < RETRIES_PER_MODEL) {
        await new Promise((r) => setTimeout(r, 5000));
        continue;
      }
      return { ok: false, retryable: true, error: lastError };
    }
    if (res.ok) {
      const json = (await res.json()) as GeminiResponse;
      const cand = json.candidates?.[0];
      const text = (cand?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
      if (!text) return { ok: false, retryable: true, error: "빈 응답" };
      const webSources = (cand?.groundingMetadata?.groundingChunks ?? [])
        .map((c) => ({ title: c.web?.title ?? "", uri: c.web?.uri ?? "" }))
        .filter((s) => s.uri);
      return { ok: true, result: { text, model, webSources } };
    }

    lastError = await describeError(res);
    if (res.status === 400 && withThinking && /thinking/i.test(lastError)) {
      withThinking = false; // thinkingLevel 미지원 모델 → 설정 없이 즉시 재시도
      attempt--;
      continue;
    }
    if (res.status === 404) return { ok: false, retryable: true, error: lastError }; // 종료된 모델 → 다음 후보
    if (res.status === 429) {
      if (isHardQuota(lastError)) {
        if (opts.googleSearch) throw new GroundingUnavailableError(lastError);
        return { ok: false, retryable: true, error: lastError }; // 이 모델 할당량 소진 → 다음 후보
      }
      if (attempt < RETRIES_PER_MODEL) {
        await new Promise((r) => setTimeout(r, Math.min(retryDelayMs(lastError) ?? 10_000, MAX_RETRY_WAIT_MS)));
        continue;
      }
      return { ok: false, retryable: true, error: lastError };
    }
    if (res.status === 503 || res.status === 500) {
      const overloaded = res.status === 503;
      // 대신할 모델이 있으면 과부하가 풀리길 기다리지 않는다
      if (overloaded && policy.stopOnOverload) return { ok: false, retryable: true, overloaded, error: lastError };
      // 일시적 과부하 → 조금 길게 기다렸다 같은 모델 재시도, 그래도 안 되면 다음 후보
      if (attempt < RETRIES_PER_MODEL) {
        await new Promise((r) => setTimeout(r, OVERLOAD_WAITS_MS[attempt] ?? MAX_RETRY_WAIT_MS));
        continue;
      }
      return { ok: false, retryable: true, overloaded, error: lastError };
    }
    // 400 등: 이 모델이 요청 형식을 거부 → 다른 모델은 받아줄 수 있으니 다음 후보로
    return { ok: false, retryable: res.status === 400, error: lastError };
  }
  return { ok: false, retryable: true, error: lastError };
}

// 품질 좋은 모델(flash)이 모두 막혀 있을 때. 약한 모델로 대충 쓰지 않고 이번 실행을 건너뛰게 한다.
export class StrongModelUnavailableError extends Error {
  constructor(detail: string) {
    super(`품질 좋은 모델(flash)을 지금 쓸 수 없음 — ${detail.slice(0, 300)}`);
    this.name = "StrongModelUnavailableError";
  }
}

const isLite = (model: string) => model.endsWith("-lite");

// 429 안내문은 길어서 핵심(한도 종류·재시도 시간)만 남긴다 → 일일 한도인지 분당 한도인지 로그에서 바로 보이게
export function shortError(err: string): string {
  const metrics = [...err.matchAll(/Quota exceeded for metric: ([\w./:-]+)(?:, limit: (\d+))?/g)].map(
    (m) => `${m[1]}${m[2] ? ` (한도 ${m[2]})` : ""}`,
  );
  if (!metrics.length) return err.slice(0, 300);
  const delay = retryDelayMs(err);
  return `HTTP 429 한도 초과 — ${[...new Set(metrics)].join(" / ")}${delay ? ` · ${Math.round(delay / 1000)}초 뒤 재시도 가능` : ""}`;
}
export async function geminiGenerate(
  secrets: Secrets,
  prompt: string,
  opts: GeminiOptions = {},
  policy: GeminiPolicy = {},
): Promise<GeminiResult> {
  const key = secrets.GEMINI_API_KEY;
  if (!key) throw new Error("Gemini 키 미등록");
  const models = (await resolveGeminiModels(secrets)).filter(
    (m) => !unavailable.has(m) && !(opts.strongOnly && isLite(m)),
  );

  const errors: string[] = [];
  for (const model of models) {
    const r = await callModel(key, model, prompt, opts, policy);
    if (r.ok) {
      recordUsage(model); // 무료 등급이라 비용 0
      // 성공한 모델을 맨 앞으로 → 같은 실행의 다음 호출은 바로 이 모델 사용
      if (candidates && candidates[0] !== model) {
        candidates = [model, ...candidates.filter((m) => m !== model)];
        console.log(`  (Gemini 사용 모델: ${model})`);
      }
      return r.result;
    }
    errors.push(`[${model}] ${r.error}`);
    console.warn(`    ↪ ${model} 실패: ${shortError(r.error)}`);
    // 종료·한도 초과(재시도 후에도)·응답 지연 → 이번 실행에서는 다시 기다리지 않음
    if (/HTTP 404|HTTP 429|응답 지연/.test(r.error)) unavailable.add(model);
    if (r.overloaded) {
      overloadCount++;
      if (policy.stopOnOverload) throw new GeminiOverloadedError(errors.join(" / "));
    }
    if (!r.retryable) break;
  }
  const detail = errors.join(" / ") || "사용 가능한 모델 없음";
  if (opts.strongOnly) throw new StrongModelUnavailableError(detail);
  throw new Error(`Gemini 모든 모델 실패 — ${detail.slice(0, 600)}`);
}
