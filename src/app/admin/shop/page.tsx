"use client";

// 쇼핑 글 관리 (2026-11-13~ 직접 쓴 글 중심으로 개편).
// 다른 곳에서 쓴 글을 붙여넣으면 사진 자리·구매 버튼 자리를 자동으로 만들고, 사진은 사이트에 올리고,
// 구매 링크는 쿠팡 파트너스 링크를 붙여넣어 건다.
// 탭: 📒 노션(노션 "쇼핑 글" → 사이트 발행, 2026-11-14~ 기본) / ✍️ 붙여넣어 초안 만들기(예비) / 📝 초안 / ✅ 발행된 글 /
//     📰 생활정보 글·✍️ 블로그 글(공개된 /info·/blog 글과 조회수 — 보기 전용, 고치기는 노션) / ⚙️ 설정(쿠팡 파트너스 API 키·노션 토큰·챗GPT 연결·고지 문구)
// 맨 위 "사용량" 카드: 무료 한도(Supabase 사진·DB, iwinv 서버 트래픽) — src/components/AdminUsageCard.tsx
// 매시간 AI 자동 글은 꺼 둠 (.github/workflows/shop-post.yml). 자동 글 설정 화면(실행·상품 선정·정보 수집·직접 입력 상품·
// 실행 기록·Gemini/Claude/네이버 키)은 화면에서만 뺐다 — 코드(scripts/shop, ShopRunsAdmin 등)와 저장된 값은 그대로.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdminNav } from "@/components/AdminNav";
import { AdminUsageCard } from "@/components/AdminUsageCard";
import { SectionAdminPosts } from "@/components/SectionAdminPosts";
import { ShopAdminPosts } from "@/components/ShopAdminPosts";
import { ShopApiKeys } from "@/components/ShopApiKeys";
import { ShopChatGptTool } from "@/components/ShopChatGptTool";
import { ShopPasteDraft } from "@/components/ShopPasteDraft";
import { useAdminGuard } from "@/lib/use-admin-guard";
import { ShopNotionPanel } from "@/components/ShopNotionPanel";
import { getSecretStatus, getShopConfig, updateDisclosureText, type ShopConfig } from "@/lib/shop-config";
import { sectionSchedule, sectionState } from "@/lib/notion-section";
import { bySection } from "@/lib/post-section";
import { DEFAULT_POST_DISCLOSURE } from "@/lib/shop-post-types";

type Tab = "notion" | "paste" | "draft" | "published" | "info" | "blog" | "settings";
const TABS: { id: Tab; label: string }[] = [
  { id: "notion", label: "📒 노션" },
  { id: "paste", label: "✍️ 붙여넣어 초안 만들기" },
  { id: "draft", label: "📝 초안" },
  { id: "published", label: "✅ 발행된 글" },
  { id: "info", label: "📰 생활정보 글" },
  { id: "blog", label: "✍️ 블로그 글" },
  { id: "settings", label: "⚙️ 설정" },
];

export default function AdminShopPage() {
  const guard = useAdminGuard("/admin/shop");
  const [tab, setTab] = useState<Tab>("notion");
  const [hasNotionToken, setHasNotionToken] = useState<boolean | null>(null);
  const [config, setConfig] = useState<ShopConfig | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  // 초안·발행 탭에서 열어 둔 글
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(async () => {
    try {
      setConfig(await getShopConfig());
      setLoadError(null);
    } catch (e) {
      setLoadError(`설정 불러오기 실패: ${e instanceof Error ? e.message : String(e)}`);
    }
    getSecretStatus()
      .then((st) => setHasNotionToken(!!st.NOTION_TOKEN))
      .catch(() => setHasNotionToken(null));
  }, []);

  useEffect(() => {
    if (guard === "authorized") load();
  }, [guard, load]);

  function go(next: Tab) {
    setTab(next);
    setOpenId(null);
    setNotice(null);
  }

  if (guard === "checking") {
    return <main className="mx-auto max-w-4xl px-5 py-12 text-center text-sm text-neutral-500">권한 확인 중…</main>;
  }
  if (guard === "denied") {
    return (
      <main className="mx-auto max-w-4xl px-5 py-12 text-center">
        <h1 className="text-xl font-bold">접근 권한이 없습니다</h1>
        <Link href="/" className="mt-5 inline-block rounded-full border border-neutral-300 dark:border-neutral-700 px-5 py-2 text-sm">
          홈으로
        </Link>
      </main>
    );
  }

  const disclosure = config?.disclosure_text?.trim() || DEFAULT_POST_DISCLOSURE;

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-5 py-8 sm:py-12 pb-16">
      <div className="mb-2">
        <h1 className="text-2xl sm:text-3xl font-bold">쇼핑 글 관리</h1>
        <p className="mt-1 text-sm text-neutral-500">
          노션 &lsquo;쇼핑 글&rsquo;(→ 쇼핑)·&lsquo;일반 글&rsquo;(→ 생활정보)·&lsquo;블로그 글&rsquo;(→ 블로그)에서 쓰고 상태를 &lsquo;발행&rsquo;으로 바꾸면 사이트에 올라가요. 다른 곳에서 쓴 글을 붙여넣어 만들 수도 있어요.
        </p>
      </div>
      <AdminNav />
      {/* 무료 한도 사용량 (사진 저장소·DB·글 수·서버 트래픽) — 관리자 전용 API 에서 읽음 */}
      <AdminUsageCard />

      <div className="-mx-1 mb-5 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => go(t.id)}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
              tab === t.id
                ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                : "border border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loadError && (
        <div className="mb-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
          {loadError} — 고지 문구는 기본 문구를 씁니다.
        </div>
      )}

      {tab === "notion" && (
        <ShopNotionPanel
          // 섹션(쇼핑 글·일반 글·블로그 글)마다 상태·일정 — 한 칸 안에 나눠 저장 (src/lib/notion-section.ts)
          // 칸이 없으면(SQL 미실행) undefined, 설정을 못 읽었으면 null
          states={config ? ("notion_sync" in config ? bySection((s) => sectionState(config.notion_sync, s)) : undefined) : null}
          // 발행 일정 칸이 없으면(shop-notion-cron.sql 미실행) undefined → 화면은 기본 일정을 보여 주고 저장은 막는다. 설정을 못 읽었으면 null
          schedules={config ? ("notion_schedule" in config ? bySection((s) => sectionSchedule(config.notion_schedule, s)) : undefined) : null}
          hasToken={hasNotionToken}
          onSynced={() => {
            void load();
            setReloadKey((k) => k + 1);
          }}
          onScheduleSaved={(column) => setConfig((c) => (c ? { ...c, notion_schedule: column } : c))}
          onOpenSettings={() => go("settings")}
        />
      )}

      {tab === "paste" && (
        <ShopPasteDraft
          disclosure={disclosure}
          onCreated={(p) => {
            // 저장한 초안을 바로 열어 사진을 올릴 수 있게
            setTab("draft");
            setOpenId(p.id);
            setNotice("초안 저장됨 — 미리보기의 사진 자리를 눌러 사진을 올리고, 링크를 채운 뒤 발행하세요.");
            setReloadKey((k) => k + 1);
          }}
        />
      )}

      {(tab === "draft" || tab === "published") && (
        <ShopAdminPosts
          status={tab}
          openId={openId}
          notice={notice}
          reloadKey={reloadKey}
          onOpen={(id) => {
            setOpenId(id);
            setNotice(null);
          }}
        />
      )}

      {/* key: 탭을 바꾸면 목록을 새로 그린다 (앞 섹션 목록이 잠깐 남지 않게) */}
      {(tab === "info" || tab === "blog") && <SectionAdminPosts key={tab} section={tab} />}

      {tab === "settings" && <SettingsTab config={config} onSaved={load} />}
    </main>
  );
}

function SettingsTab({ config, onSaved }: { config: ShopConfig | null; onSaved: () => Promise<void> }) {
  const [text, setText] = useState(config?.disclosure_text ?? "");
  const [keysSaved, setKeysSaved] = useState(0); // 쿠팡 키를 저장하면 챗GPT 연결 칸의 "쿠팡 키 있음" 표시도 새로
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setText(config?.disclosure_text ?? "");
  }, [config?.disclosure_text]);

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      await updateDisclosureText(text);
      await onSaved();
      setMsg("저장됨 — 앞으로 만드는 글에 들어가요");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "저장 실패");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* 쿠팡·노션·Gemini 만 보여 줌 (다른 키는 화면에서만 숨김 — 저장된 값은 지우지 않음). Gemini: 생활글 상품 카드 고르기 (2026-12-16 다시 보이게) */}
      <ShopApiKeys
        check={config?.key_check ?? {}}
        checkedAt={config?.key_check_at ?? null}
        only={["coupang", "notion", "gemini"]}
        onSaved={() => {
          setKeysSaved((k) => k + 1);
          void onSaved();
        }}
      />

      {/* 쿠팡 키는 챗GPT 도구 API 에만 쓴다 (사장님 결정 2026-11-24) — 도구 토큰·연결 안내 */}
      <ShopChatGptTool reloadKey={keysSaved} />

      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 sm:p-6">
        <h2 className="font-bold">쿠팡 파트너스 고지 문구</h2>
        <p className="mt-1 text-xs text-neutral-500">공정위 지침상 필수. 모든 글 맨 위에 들어가요 (이미 만든 글은 만들 때 문구 그대로).</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          placeholder={DEFAULT_POST_DISCLOSURE}
          className="mt-3 w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm"
        />
        <div className="mt-2 flex items-center justify-end gap-2">
          {msg && <span className="text-xs text-neutral-500">{msg}</span>}
          <button
            onClick={save}
            disabled={busy || !config}
            className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {busy ? "저장 중…" : "저장"}
          </button>
        </div>
      </section>

      <p className="text-xs leading-relaxed text-neutral-500">
        매시간 AI 자동 글은 꺼져 있어요. 다시 켜려면 <code>.github/workflows/shop-post.yml</code> 의 주석대로 schedule 을 되살리면 돼요.
      </p>
    </div>
  );
}
