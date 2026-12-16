// 배포 직후, 주소모음(/picks)에서 새로 생기거나 내용이 바뀐 페이지만 IndexNow(네이버·Bing)로 알린다.
// 구글은 IndexNow 를 받지 않으므로 사이트맵 lastmod(실제 수정일)로 알린다 — src/lib/picks-dates.ts
//
// 비교 방법: 직전 커밋(HEAD~1)의 데이터 파일과 지금 파일을 각각 불러와 페이지마다 "지문"(내용 JSON)을 만들고,
// 지문이 달라진 주소만 보낸다. 옛 버전은 데이터 파일과 그 파일이 import 하는 파일(DATA_DEPS)만 꺼내 불러온다.
//   12/16: picks.ts 가 picks-search-demand.ts 를 import 하게 되자 옛 버전을 못 불러 알림이 통째로 빠짐 →
//   데이터 파일에 상대 경로 import 를 더하면 DATA_DEPS 에도 넣는다 (scripts/picks.test.ts 가 검사).
//
// 실행 (deploy.yml 의 마지막 단계, checkout fetch-depth: 2 필요):
//   npx tsx --tsconfig tsconfig.json scripts/ops/picks-indexnow.ts          → 바뀐 주소 출력 + 전송
//   npx tsx --tsconfig tsconfig.json scripts/ops/picks-indexnow.ts --dry    → 출력만
//   … picks-indexnow.ts --since <커밋>                                      → 그 커밋 이후 바뀐 것 (빠진 알림 다시 보내기)
// 로그는 공개 저장소에 남으므로 공개 주소(경로)와 응답 코드만 찍는다.

import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

// 지문을 만드는 데 필요한 모듈 모양 (옛 버전에 없는 함수는 비워 둘 수 있게 느슨하게 받는다)
type PicksModule = {
  PICK_CATEGORIES: { slug: string; title: string; oneLiner: string; groups: { items: unknown[] }[] }[];
  listHubs: () => { categorySlug: string; hubSlug: string; item: unknown }[];
  hubMeta?: (item: never, categorySlug: string) => unknown;
  HUB_FAQ?: unknown;
};
type ListModule = { slug: string }[];

export type PickSources = {
  picks: PicksModule;
  comparisons: ListModule;
  checklists: ListModule;
};

// 주소 → 그 페이지 내용을 나타내는 문자열. 페이지 화면에 나오는 데이터가 바뀌면 이 값도 바뀐다.
export function pickPageFingerprints(src: PickSources): Map<string, string> {
  const fp = new Map<string, string>();
  const { picks } = src;
  fp.set(
    "/picks",
    JSON.stringify([picks.PICK_CATEGORIES.map((c) => [c.slug, c.title, c.oneLiner]), picks.HUB_FAQ ?? null]),
  );
  for (const c of picks.PICK_CATEGORIES) fp.set(`/picks/${c.slug}`, JSON.stringify(c));
  for (const e of picks.listHubs()) {
    const meta = picks.hubMeta ? picks.hubMeta(e.item as never, e.categorySlug) : null;
    fp.set(`/picks/${e.categorySlug}/${e.hubSlug}`, JSON.stringify([e.item, meta]));
  }
  fp.set("/picks/vs", JSON.stringify(src.comparisons));
  for (const c of src.comparisons) fp.set(`/picks/vs/${c.slug}`, JSON.stringify(c));
  fp.set("/picks/checklist", JSON.stringify(src.checklists));
  for (const c of src.checklists) fp.set(`/picks/checklist/${c.slug}`, JSON.stringify(c));
  return fp;
}

// 지금 있는 주소 중 새로 생겼거나 지문이 달라진 것 (없어진 주소는 보내지 않는다)
export function changedPaths(prev: Map<string, string>, curr: Map<string, string>): string[] {
  return [...curr.keys()].filter((path) => prev.get(path) !== curr.get(path));
}

const DATA_FILES = {
  picks: "src/lib/picks.ts",
  comparisons: "src/lib/comparisons.ts",
  checklists: "src/lib/checklists.ts",
} as const;
// 데이터 파일이 import 하는 파일 — 옛 커밋에 없으면(아직 안 생겼던 때) 건너뛴다
export const DATA_DEPS = ["src/lib/picks-search-demand.ts"] as const;
export const PREV_FILES: readonly string[] = [...Object.values(DATA_FILES), ...DATA_DEPS];

async function loadSources(dir: string): Promise<PickSources> {
  const load = (rel: string) => import(pathToFileURL(resolve(dir, rel)).href);
  const [picks, comparisons, checklists] = await Promise.all([
    load(DATA_FILES.picks),
    load(DATA_FILES.comparisons),
    load(DATA_FILES.checklists),
  ]);
  return { picks, comparisons: comparisons.COMPARISONS, checklists: checklists.CHECKLISTS };
}

// 직전 커밋의 데이터 파일을 임시 폴더에 꺼낸다. 꺼낼 수 없으면(얕은 clone 등) null
function checkoutPrevious(rev: string): string | null {
  const dir = mkdtempSync(join(tmpdir(), "picks-prev-"));
  const copy = (rel: string) => {
    const body = execFileSync("git", ["show", `${rev}:${rel}`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
    const out = join(dir, rel);
    execFileSync("mkdir", ["-p", join(out, "..")]);
    writeFileSync(out, body);
  };
  try {
    for (const rel of Object.values(DATA_FILES)) copy(rel);
  } catch {
    return null;
  }
  for (const rel of DATA_DEPS) {
    try {
      copy(rel);
    } catch {
      // 그 커밋에는 아직 없던 파일
    }
  }
  return dir;
}

async function main() {
  const dry = process.argv.includes("--dry");
  // --since <커밋>: 알림이 빠진 배포를 나중에 다시 보낼 때 (기본은 직전 커밋)
  const since = process.argv.includes("--since") ? process.argv[process.argv.indexOf("--since") + 1] : "HEAD~1";
  const prevDir = checkoutPrevious(since);
  if (!prevDir) {
    // 전체를 다 보내면 검색엔진이 스팸으로 볼 수 있으므로, 비교할 수 없으면 아무것도 보내지 않는다
    console.log("직전 커밋을 꺼낼 수 없어 건너뜀 (checkout fetch-depth: 2 확인)");
    return;
  }
  const [prev, curr] = await Promise.all([loadSources(prevDir), loadSources(process.cwd())]);
  const paths = changedPaths(pickPageFingerprints(prev), pickPageFingerprints(curr));
  console.log(`주소모음 바뀐 페이지 ${paths.length}개`);
  for (const p of paths) console.log(`  ${p}`);
  if (dry || paths.length === 0) return;
  const { pingIndexNow } = await import("../../src/lib/indexnow");
  for (const r of await pingIndexNow(paths)) console.log(`IndexNow ${r.endpoint} → ${r.status}`);
}

if (process.argv[1]?.endsWith("picks-indexnow.ts")) {
  main().catch((e) => {
    // 알림 실패로 배포가 실패로 보이지 않게 — 메시지만 남긴다
    console.log(`IndexNow 알림 실패: ${e instanceof Error ? e.message : e}`);
  });
}
