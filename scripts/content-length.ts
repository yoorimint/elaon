// 주소모음·비교 글 글자 수 상한 — 사장님 지적("통글", "안 적어도 되는 말", "기존 양식에서 변형")으로 2026-12-16 도입.
// 기준은 기존 글 양식 길이. 사실은 정확하게, 문장은 짧게 — 길어지면 표·FAQ·장단점으로 나눈다.
// 작성 지침(에이전트용)과 같은 숫자를 쓴다. 숫자를 바꾸면 지침도 같이 바꾼다.
import type { PickItem } from "@/lib/picks";
import type { Comparison } from "@/lib/comparisons";

export const COMPARISON_LIMITS = {
  title: 45, oneLiner: 60, headline: 50, description: 110, introParagraphs: 2, introParagraph: 150,
  sideBlurb: 30, sideBullet: 30, scoreLabel: 15, scoreNote: 60, price: 30,
  scenario: 30, scenarioReason: 45, tableLabel: 15, tableValue: 25, faqQ: 40, faqA: 120,
} as const;

export const PICK_LIMITS = {
  // 기존 항목 상위 10% 길이 안쪽 (FAQ 답은 기존이 너무 길어 200자로 줄임)
  blurb: 45, details: 180, tip: 120, pricingNote: 40, useCase: 25, introParagraphs: 3, introParagraph: 170,
  featureBody: 60, proCon: 35, koreanContext: 150, guideBody: 70, faqA: 200,
} as const;

// 상한을 넘는 곳을 "필드: 글자 수/상한 — 앞부분" 형태로 모은다
function collect(out: string[], field: string, text: string | undefined, max: number) {
  if (text && text.length > max) out.push(`${field}: ${text.length}/${max} — ${text.slice(0, 24)}…`);
}

export function comparisonLengthIssues(c: Comparison): string[] {
  const L = COMPARISON_LIMITS;
  const o: string[] = [];
  collect(o, "title", c.title, L.title);
  collect(o, "oneLiner", c.oneLiner, L.oneLiner);
  collect(o, "headline", c.headline, L.headline);
  collect(o, "description", c.description, L.description);
  if (c.longIntro.length > L.introParagraphs) o.push(`longIntro: ${c.longIntro.length}문단/${L.introParagraphs}`);
  c.longIntro.forEach((p, i) => collect(o, `longIntro[${i}]`, p, L.introParagraph));
  for (const side of [c.a, c.b]) {
    collect(o, `${side.name}.blurb`, side.blurb, L.sideBlurb);
    for (const t of [...side.recommendedFor, ...side.pros, ...side.cons]) collect(o, `${side.name} 항목`, t, L.sideBullet);
  }
  for (const s of c.scores) {
    collect(o, "scores.label", s.label, L.scoreLabel);
    collect(o, `scores.note(${s.label})`, s.note, L.scoreNote);
  }
  for (const p of c.pricing) for (const v of [p.aPrice, p.bPrice]) collect(o, `pricing(${p.plan})`, v, L.price);
  for (const s of c.scenarios) {
    collect(o, "scenario", s.scenario, L.scenario);
    collect(o, "scenario.reason", s.reason, L.scenarioReason);
  }
  for (const r of c.detailTable) {
    collect(o, "table.label", r.label, L.tableLabel);
    for (const v of [r.aValue, r.bValue]) collect(o, `table(${r.label})`, v, L.tableValue);
  }
  for (const f of c.faq) {
    collect(o, "faq.q", f.q, L.faqQ);
    collect(o, `faq.a(${f.q.slice(0, 12)})`, f.a, L.faqA);
  }
  return o;
}

export function pickLengthIssues(it: PickItem): string[] {
  const L = PICK_LIMITS;
  const o: string[] = [];
  collect(o, "blurb", it.blurb, L.blurb);
  collect(o, "details", it.details, L.details);
  collect(o, "tip", it.tip, L.tip);
  collect(o, "pricingNote", it.pricingNote, L.pricingNote);
  for (const u of it.useCases) collect(o, "useCase", u, L.useCase);
  const d = it.detailContent;
  if (d) {
    if (d.longIntro.length > L.introParagraphs) o.push(`longIntro: ${d.longIntro.length}문단/${L.introParagraphs}`);
    d.longIntro.forEach((p, i) => collect(o, `longIntro[${i}]`, p, L.introParagraph));
    for (const f of d.features) collect(o, `feature(${f.title})`, f.body, L.featureBody);
    for (const t of [...(d.pros ?? []), ...(d.cons ?? [])]) collect(o, "장단점", t, L.proCon);
    collect(o, "koreanContext", d.koreanContext, L.koreanContext);
    for (const g of d.startingGuide ?? []) collect(o, `guide${g.step}`, g.body, L.guideBody);
    for (const f of d.faq ?? []) collect(o, `faq.a(${f.q.slice(0, 12)})`, f.a, L.faqA);
  }
  return o;
}
