// 노션 동기화의 Supabase 쪽 (service role 클라이언트 — 서버·GitHub Actions 전용).
// 관리자 API 라우트와 scripts/shop/notion-sync.ts 가 같이 쓴다.
// 저장소는 섹션(쇼핑·일반 글·블로그 글) 하나에 묶는다 — 글 목록은 그 섹션 pair_key 앞부분·content.section 으로,
// 상태·일정은 shop_config 칸 안 그 섹션 몫만 읽고 쓴다 (src/lib/notion-section.ts).

import { createHash, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createNotionClient } from "./notion-api";
import { type NotionSchedule } from "./notion-schedule";
import { NOTION_SECTIONS, sectionSchedule, sectionState, withSectionState } from "./notion-section";
import { NOTION_PARENT_PAGE_ID } from "./notion-shop";
import {
  fetchImageDefault,
  pairKeyOf,
  type LinkedRow,
  type StoredPost,
  type SyncDeps,
  type SyncMode,
  type SyncOptions,
  type SyncStore,
} from "./notion-sync";
import { inSection, parsePostSection, type PostSection } from "./post-section";
import { DEFAULT_POST_DISCLOSURE, isManualContent } from "./shop-post-types";

const BUCKET = "shop-images";
export const IMAGE_CACHE_SECONDS = "31536000"; // 1년 (Supabase storage 의 cacheControl 은 초 단위 문자열)

// 가벼운 목록에 읽는 칸 (별칭:content->notion->>키 — PostgREST JSON 경로 select)
const LINKED_COLUMNS = [
  "id",
  "slug",
  "status",
  "title",
  "kind:content->>kind",
  "section:content->>section",
  "pageId:content->notion->>pageId",
  "lastEditedTime:content->notion->>lastEditedTime",
  "syncedAt:content->notion->>syncedAt",
  "convertVersion:content->notion->convertVersion",
].join(",");
const FULL_COLUMNS = "id,slug,status,published_at,title,description,content,products";
const LINKED_PAGE = 1000;
const MAX_LINKED_ROWS = 20_000; // 안전 상한 (무한 반복 방지)
const PAIR_KEY_CHUNK = 50;

type LinkedSelectRow = {
  id: string;
  slug: string;
  status: LinkedRow["status"];
  title: string;
  kind: string | null;
  section: string | null;
  pageId: string | null;
  lastEditedTime: string | null;
  syncedAt: string | null;
  convertVersion: unknown;
};

// 수동 글(kind=manual)이면서 노션 페이지 id 가 있고 이 섹션인 것만 (예전 listLinkedPosts 의 isManualContent 거르기와 같은 뜻)
function toLinkedRow(r: LinkedSelectRow, section: PostSection): LinkedRow[] {
  if (r.kind !== "manual" || !r.pageId || !inSection({ section: r.section }, section)) return [];
  return [
    {
      id: r.id,
      slug: r.slug,
      status: r.status,
      title: r.title,
      notion: {
        pageId: r.pageId,
        lastEditedTime: r.lastEditedTime ?? "",
        syncedAt: r.syncedAt ?? "",
        ...(typeof r.convertVersion === "number" ? { convertVersion: r.convertVersion } : {}),
      },
    },
  ];
}

export function supabaseSyncStore(sb: SupabaseClient, section: PostSection = "shop"): SyncStore {
  const prefix = NOTION_SECTIONS[section].pairPrefix;
  // shop_config.notion_sync 칸 전체 (없으면 null — SQL 미실행)
  const readSyncColumn = async (): Promise<Record<string, unknown> | null> => {
    const { data, error } = await sb.from("shop_config").select("notion_sync").eq("id", 1).maybeSingle();
    if (error || !data) return null;
    return ((data as { notion_sync?: Record<string, unknown> | null }).notion_sync ?? {}) as Record<string, unknown>;
  };
  return {
    // 판단용 가벼운 목록: 본문(content 전체)·상품은 읽지 않고 content.notion 안의 필요한 값만 JSON 경로로 꺼낸다
    // (글 1,000편이면 본문까지는 실행마다 수십 MB, 이 목록은 수백 KB)
    async listLinked(pageIds) {
      const rows: LinkedSelectRow[] = [];
      if (pageIds) {
        // 받은 페이지의 글만 pair_key 로 (인덱스 shop_posts_pair_idx). 주소가 너무 길어지지 않게 나눠서
        for (let i = 0; i < pageIds.length; i += PAIR_KEY_CHUNK) {
          const keys = pageIds.slice(i, i + PAIR_KEY_CHUNK).map((id) => pairKeyOf(id, section));
          const { data, error } = await sb.from("shop_posts").select(LINKED_COLUMNS).in("pair_key", keys);
          if (error) throw new Error(`shop_posts 읽기 실패: ${error.message}`);
          rows.push(...((data ?? []) as unknown as LinkedSelectRow[]));
        }
      } else {
        // 전체: 서버 한 번 응답 줄 수 상한(Supabase 기본 1,000)이 있어 받은 줄 수만큼 넘기며 빈 응답까지 이어 받는다
        for (let from = 0; from < MAX_LINKED_ROWS; ) {
          const { data, error } = await sb
            .from("shop_posts")
            .select(LINKED_COLUMNS)
            .like("pair_key", `${prefix}%`)
            .order("id")
            .range(from, from + LINKED_PAGE - 1);
          if (error) throw new Error(`shop_posts 읽기 실패: ${error.message}`);
          const got = (data ?? []) as unknown as LinkedSelectRow[];
          if (!got.length) break;
          rows.push(...got);
          from += got.length;
        }
      }
      return rows.flatMap((r) => toLinkedRow(r, section));
    },
    async loadPost(id) {
      const { data, error } = await sb.from("shop_posts").select(FULL_COLUMNS).eq("id", id).maybeSingle();
      if (error) throw new Error(`shop_posts 읽기 실패: ${error.message}`);
      const p = data as StoredPost | null;
      return p && isManualContent(p.content) && p.content.notion?.pageId && inSection(p.content, section) ? p : null;
    },
    async insertPost(row) {
      const { error } = await sb.from("shop_posts").insert({ ...row, sources: [], stats: {} });
      if (!error) return "ok";
      if (error.code === "23505") return "duplicate"; // unique 위반 (slug)
      throw new Error(`글 저장 실패: ${error.message}`);
    },
    async updatePost(id, patch) {
      const { error } = await sb.from("shop_posts").update(patch).eq("id", id);
      if (error) throw new Error(`글 저장 실패: ${error.message}`);
    },
    // shop_config.notion_sync 칸이 없으면(SQL 미실행) null → 동기화는 되지만 실패 기억·마지막 결과는 저장 안 됨
    async loadState() {
      const column = await readSyncColumn();
      return column === null ? null : sectionState(column, section);
    },
    // 저장 직전에 칸을 다시 읽어 이 섹션 몫만 바꾼다 (같은 실행에서 앞서 저장한 다른 섹션 상태를 덮지 않게).
    // 다시 읽기가 실패하면 쓰지 않는다 (다른 섹션 몫을 모른 채 쓰면 그 상태가 지워진다 — runNotionSync 가 "상태 저장 실패"로 남김)
    async saveState(state) {
      const column = await readSyncColumn();
      if (column === null) throw new Error("저장 전 상태 다시 읽기 실패 — 이번 실행 상태는 저장하지 않았어요");
      const { error } = await sb.from("shop_config").update({ notion_sync: withSectionState(column, section, state) }).eq("id", 1);
      if (error) throw new Error(error.message);
    },
    loadSchedule: () => loadNotionSchedule(sb, section),
    async disclosure() {
      const { data } = await sb.from("shop_config").select("disclosure_text").eq("id", 1).maybeSingle();
      return ((data as { disclosure_text?: string } | null)?.disclosure_text ?? "").trim() || DEFAULT_POST_DISCLOSURE;
    },
    // 브라우저·CDN 캐시 1년: 파일 이름이 원본 해시 + 변환 버전으로 정해져서(notion-sync.ts notionImagePath)
    // 같은 이름에는 언제나 같은 내용이 들어간다 → 오래 캐시해도 옛 사진이 보일 일이 없다 (사진을 바꾸면 이름이 바뀜).
    // 전송량(egress)을 줄이려고 (Supabase 무료 한도 월 약 10GB)
    async uploadImage(path, bytes, contentType) {
      const up = await sb.storage.from(BUCKET).upload(path, bytes, { contentType, upsert: true, cacheControl: IMAGE_CACHE_SECONDS });
      if (up.error) throw new Error(`사진 업로드 실패: ${up.error.message}`);
      return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    },
  };
}

// 발행 일정 (관리자 📒 노션 탭 "발행 일정", shop_config.notion_schedule — 쇼핑은 맨 위, 일반 글은 .info, 블로그 글은 .blog).
// 칸이 없으면(supabase/shop-notion-cron.sql 미실행) 섹션 기본값 — 쇼핑: 예전과 같은 하루 3번(새벽 1시·오전 9시·오후 5시) × 1편, 일반 글·블로그 글: 오후 7시 1편
export async function loadNotionSchedule(sb: SupabaseClient, section: PostSection = "shop"): Promise<NotionSchedule> {
  const { data, error } = await sb.from("shop_config").select("notion_schedule").eq("id", 1).maybeSingle();
  return sectionSchedule(error || !data ? null : (data as { notion_schedule?: unknown }).notion_schedule, section);
}

// 노션 토큰: 관리자 화면에서 저장한 값(shop_secrets.NOTION_TOKEN). 없으면 환경변수 NOTION_TOKEN (예비)
export async function loadNotionToken(sb: SupabaseClient): Promise<string> {
  const { data } = await sb.from("shop_secrets").select("value").eq("name", "NOTION_TOKEN").maybeSingle();
  return ((data as { value?: string } | null)?.value ?? process.env.NOTION_TOKEN ?? "").trim();
}

export const SITE_URL = (process.env.SITE_URL ?? "https://www.eloan.kr").replace(/\/$/, "");
// 섹션 데이터베이스를 찾고 만들 노션 부모 페이지: 섹션에 따로 정한 페이지(블로그 — NOTION_SECTIONS.blog.parentPageId)가 먼저,
// 없으면 공통 부모 페이지 (환경변수 NOTION_PARENT_PAGE_ID 로 바꿀 수 있음 — 쇼핑 글·일반 글은 예전 그대로)
export const parentPageId = (section: PostSection = "shop") =>
  (NOTION_SECTIONS[section].parentPageId ?? process.env.NOTION_PARENT_PAGE_ID ?? NOTION_PARENT_PAGE_ID).trim();

// 두 실행 경로가 쓰는 의존성 묶음 (섹션 하나). NOTION_API_BASE 는 목업 시험용 (기본 공식 주소)
export function syncDeps(sb: SupabaseClient, token: string, o: { section?: PostSection; log?: (m: string) => void } = {}): SyncDeps {
  const { section = "shop", log } = o;
  return {
    notion: createNotionClient({ token, baseUrl: process.env.NOTION_API_BASE || undefined }),
    store: supabaseSyncStore(sb, section),
    fetchImage: fetchImageDefault,
    siteUrl: SITE_URL,
    log,
  };
}

// ---------- 예약 실행 (서버 crontab — scripts/server/notion-cron.sh → POST /api/shop/notion-sync) ----------
// supabase/shop-notion-cron.sql 이 DB 안에서 만든 랜덤 비밀값(shop_secrets.NOTION_CRON_SECRET)을 예약 실행이 헤더로 보내고 (서버는 배포가 .env 에 같은 값을 적어 둠),
// API 라우트는 service role 로 같은 값을 읽어 비교한다 (사장님이 비밀값을 복사할 필요 없음. 관리자 화면 허용 목록에는 없어 덮어쓸 수 없음)

export const CRON_SECRET_NAME = "NOTION_CRON_SECRET";
export const CRON_SECRET_HEADER = "x-notion-cron-secret";
const CRON_SECRET_MIN_LENGTH = 32; // SQL 이 만드는 값은 64자 (uuid 2개)

// 상수 시간 비교: 길이가 달라도 sha256 으로 길이를 맞춰 비교한다
export function sameSecret(given: string, expected: string): boolean {
  if (!given || expected.length < CRON_SECRET_MIN_LENGTH) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function verifyCronSecret(sb: SupabaseClient, given: string | null): Promise<boolean> {
  const g = (given ?? "").trim();
  if (!g) return false;
  const { data, error } = await sb.from("shop_secrets").select("value").eq("name", CRON_SECRET_NAME).maybeSingle();
  if (error || !data) return false;
  return sameSecret(g, String((data as { value?: unknown }).value ?? "").trim());
}

// 실행 경로별 옵션 (Vercel 함수 60초 안에서: deadline 뒤에는 새 페이지를 시작하지 않는다 — 사진 많은 글도 한 편 10초 안팎)
//  - cron: 예약 실행(매시). 새 글은 발행 일정의 발행 시각에만 perRun 편, 공개 글 갱신·내림은 매번 시간 안에서 전부
//  - admin: 관리자 버튼. 언제나 전체 조회(놓친 수정·휴지통까지). 모드는 버튼마다 (남으면 화면에 "버튼 한 번 더" 안내)
//      updates(기본) = "수정만 지금 반영": 공개 글 갱신·내림만, 새 글 0편 — 대기 글은 그대로 다음 발행 시각에
//      all = "대기 글까지 전부 지금 올리기": 새 글 제한 없이 시간 안에서 전부
//    cron 은 모드를 받지 않는다 (발행 일정대로)
// 섹션은 한 요청 안에서 쇼핑 → 일반 글 → 블로그 순서로 돈다. 쇼핑은 예전과 같은 35초, 일반 글은 요청 시작부터 45초,
// 블로그는 50초까지 (앞 섹션이 일찍 끝나면 남은 시간을 쓴다. 관리자 버튼은 nginx 를 거쳐서 전체가 60초 안에 끝나야 한다 — 한 편이 10초 안팎).
// 상한이 지나도 노션 목록 조회는 하고(가벼움) 새 페이지 처리만 다음 실행으로 넘긴다
export const ROUTE_TIME_BUDGET_MS = 35_000;
export const ROUTE_SECTION_BUDGET_MS: Record<PostSection, number> = { shop: ROUTE_TIME_BUDGET_MS, info: 45_000, blog: 50_000 };
export function routeSyncOptions(
  kind: "cron" | "admin",
  parentPageId: string,
  startMs: number,
  mode: SyncMode = "updates",
  section: PostSection = "shop",
  publishOne = false,
): SyncOptions {
  return {
    section,
    trigger: kind,
    parentPageId,
    maxPages: 50,
    deadline: startMs + ROUTE_SECTION_BUDGET_MS[section],
    // "1편만 지금 올리기": 발행 일정과 상관없이 대기열 맨 앞 1편 (공개 글 갱신·내림은 평소처럼). 발행 칸(publishSlot)은 쓰지 않는다
    ...(publishOne ? { mode: "all" as const, newLimit: 1 } : kind === "cron" ? { newLimit: "schedule" as const } : { mode }),
  };
}

// 요청 본문 { mode: "one", section } = 그 섹션 대기 글 1편만 지금 올리기 (관리자 버튼, 또는 비밀값을 가진 운영 점검의 수동 실행).
// 다른 섹션은 이번 요청에서 돌지 않는다. 예약 실행(서버 crontab·pg_cron)은 본문이 {} 라 해당 없음 → 발행 일정대로
export function parsePublishOne(body: unknown): PostSection | null {
  const o = body && typeof body === "object" ? (body as { mode?: unknown; section?: unknown }) : null;
  if (!o || o.mode !== "one") return null;
  return parsePostSection(o.section);
}

// 관리자 요청 본문 { mode } 읽기. "all" 이라고 분명히 보낸 경우만 전부 올리기, 나머지(없음·이상한 값)는 안전한 "updates"
export function parseAdminSyncMode(body: unknown): SyncMode {
  const mode = body && typeof body === "object" ? (body as { mode?: unknown }).mode : undefined;
  return mode === "all" ? "all" : "updates";
}
