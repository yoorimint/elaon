"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Bar,
  BarChart,
  Legend,
  CartesianGrid,
} from "recharts";
import { useAuth } from "@/components/AuthProvider";
import { AdminNav } from "@/components/AdminNav";
import { AdminCrawlerCard } from "@/components/AdminCrawlerCard";
import { isAdmin } from "@/lib/admin";
import {
  getReferrerStats,
  getSiteStats,
  getVisitsTrend,
  type ReferrerRow,
  type SiteStats,
  type VisitTrendRow,
} from "@/lib/site-stats";
import { getPostViewStats, sectionLabel, todayRows, type PostViewRow } from "@/lib/post-view-stats";
import { ADMIN_STAT_SLOTS } from "@/lib/ads-config";
import { clickRateText, type BarCount, type BarStatRow } from "@/lib/bar-rotation";
import { getBarStats } from "@/lib/bar-stats-client";

function Card({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "pos" | "neg" | "warn";
}) {
  const color =
    tone === "pos"
      ? "text-emerald-600 dark:text-emerald-400"
      : tone === "neg"
        ? "text-red-600 dark:text-red-400"
        : tone === "warn"
          ? "text-amber-600 dark:text-amber-400"
          : "";
  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className={`mt-1 text-2xl font-bold ${color}`}>{value}</div>
      {hint && <div className="mt-0.5 text-[11px] text-neutral-500">{hint}</div>}
    </div>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [stats, setStats] = useState<SiteStats | null>(null);
  const [trend, setTrend] = useState<VisitTrendRow[]>([]);
  const [referrers, setReferrers] = useState<ReferrerRow[]>([]);
  const [postViews, setPostViews] = useState<PostViewRow[]>([]);
  const [postViewsError, setPostViewsError] = useState<string | null>(null);
  const [barStats, setBarStats] = useState<BarStatRow[]>([]);
  const [barStatsError, setBarStatsError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const [s, t, r] = await Promise.all([getSiteStats(), getVisitsTrend(), getReferrerStats()]);
      setStats(s);
      setTrend(t);
      setReferrers(r);
      // 글별 조회수는 따로 — 못 읽어도 나머지 지표는 보이게
      setPostViewsError(null);
      setPostViews(await getPostViewStats().catch((e) => {
        setPostViewsError(e instanceof Error ? e.message : String(e));
        return [];
      }));
      // 배너 클릭률 (SQL 실행 전이면 안내만). 지금 나가는 자리만 — 꺼 둔·안 쓰는 배너("old" 줄)는 숨긴다
      setBarStatsError(null);
      setBarStats(
        await getBarStats(ADMIN_STAT_SLOTS)
          .then((rows) => rows.filter((r) => r.kind !== "old"))
          .catch((e) => {
            setBarStatsError(e instanceof Error ? e.message : String(e));
            return [];
          }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "불러오기 실패");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    isAdmin().then((ok) => {
      setAuthorized(ok);
      setChecking(false);
      if (ok) load();
    });
  }, [user, authLoading, router, load]);

  if (authLoading || checking) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-12 text-center text-sm text-neutral-500">
        권한 확인 중…
      </main>
    );
  }
  if (!authorized) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-12 text-center">
        <h1 className="text-xl font-bold">접근 권한이 없습니다</h1>
        <Link
          href="/"
          className="mt-5 inline-block rounded-full border border-neutral-300 dark:border-neutral-700 px-5 py-2 text-sm"
        >
          홈으로
        </Link>
      </main>
    );
  }

  const trendData = trend.map((r) => ({
    date: r.date.slice(5), // MM-DD
    유니크: r.uniques,
    페이지뷰: r.views,
  }));

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:py-12">
      <div className="mb-2">
        <h1 className="text-2xl sm:text-3xl font-bold">어드민 대시보드</h1>
        <p className="mt-1 text-sm text-neutral-500">
          사이트 운영 지표와 검토 대기 항목을 한눈에.
        </p>
      </div>
      <AdminNav />

      <div className="mb-4 flex justify-end">
        <button
          onClick={load}
          disabled={refreshing}
          className="rounded-full border border-neutral-300 dark:border-neutral-700 px-4 py-2 text-sm"
        >
          {refreshing ? "갱신 중…" : "새로고침"}
        </button>
      </div>
      {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

      {stats && (
        <>
          <h2 className="text-sm font-semibold text-neutral-500 mb-2">오늘</h2>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
            <Card
              label="방문자 (유니크)"
              value={stats.today_uniques.toLocaleString()}
              hint={`어제 ${stats.yesterday_uniques.toLocaleString()}명`}
              tone="pos"
            />
            <Card
              label="페이지뷰"
              value={stats.today_visits.toLocaleString()}
            />
            <Card
              label="신규 가입"
              value={stats.today_signups.toLocaleString()}
              hint="회원가입 화면은 없앰 — 0 이 아니면 확인"
              tone={stats.today_signups > 0 ? "warn" : undefined}
            />
            <Card
              label="최근 7일 유니크"
              value={stats.week_uniques.toLocaleString()}
            />
            <Card
              label="누적 회원"
              value={stats.total_users.toLocaleString()}
            />
          </div>

          <h2 className="text-sm font-semibold text-neutral-500 mt-8 mb-2">
            관리 대기
          </h2>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
            <Card
              label="제재 계정"
              value={stats.banned_users.toLocaleString()}
              tone={stats.banned_users > 0 ? "neg" : undefined}
            />
            <Card
              label="답변 대기 건의"
              value={stats.open_suggestions.toLocaleString()}
              tone={stats.open_suggestions > 0 ? "warn" : undefined}
              hint="유저가 보낸 미답변 건의"
            />
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 flex flex-col justify-center">
              <Link
                href="/admin/users"
                className="text-sm font-semibold text-brand hover:underline"
              >
                회원 관리로 →
              </Link>
            </div>
          </div>

          <h2 className="text-sm font-semibold text-neutral-500 mt-8 mb-2">
            최근 14일 방문 추이
          </h2>
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-2">
            {trendData.length < 2 ? (
              <div className="flex h-56 items-center justify-center text-sm text-neutral-500">
                데이터가 쌓이면 그래프가 표시됩니다.
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="유니크" fill="#5b8cff" />
                    <Bar dataKey="페이지뷰" fill="#a3a3a3" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* 검색 로봇(네이버·구글·Bing·다음)이 실제로 와서 읽은 곳 — 서버 기록에서 직접 읽음 (src/lib/crawler-report.ts) */}
          <AdminCrawlerCard />

          <BarStatsTable rows={barStats} error={barStatsError} />

          <PostViewsTable rows={todayRows(postViews)} error={postViewsError} />

          <div className="grid gap-6 mt-8 sm:grid-cols-2">
            <RankTable
              title="유입 사이트 TOP (최근 30일)"
              emptyHint="외부에서 유입되면 집계됩니다."
              headLabel="도메인"
              rows={referrers.map((r) => ({
                key: r.domain,
                label: r.domain,
                visits: r.visits,
                uniques: r.uniques,
              }))}
            />
          </div>
          <p className="mt-3 text-[11px] text-neutral-500">
            검색 키워드는 구글·네이버가 referrer 에 실어주지 않아 여기선 보이지 않습니다.
            키워드는 Google Search Console / 네이버 서치어드바이저에서 확인하세요.
          </p>
        </>
      )}
    </main>
  );
}

// 하단 순환 바 노출·클릭·클릭률 (src/lib/bar-rotation.ts aggregateBarStats — 오늘·7일·30일, 여러 배너 자리는 합계 + 배너별)
function BarStatsTable({ rows, error }: { rows: BarStatRow[]; error: string | null }) {
  const cell = (c: BarCount) => (
    <>
      <span className="font-semibold">{clickRateText(c)}</span>
      <span className="block text-[11px] text-neutral-500">
        {c.clicks.toLocaleString()} / {c.shows.toLocaleString()}
      </span>
    </>
  );
  return (
    <div className="mt-8 rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
      <div className="px-4 py-3 bg-neutral-50 dark:bg-neutral-900 text-sm font-semibold">배너 클릭률 (클릭 / 노출)</div>
      {error ? (
        <div className="px-4 py-8 text-center text-xs text-red-600">{error}</div>
      ) : (
        <table className="w-full text-sm">
          <thead className="text-xs text-neutral-500">
            <tr className="border-b border-neutral-200 dark:border-neutral-800">
              <th className="px-3 py-2 text-left font-normal">배너</th>
              <th className="px-3 py-2 text-right font-normal w-24">오늘</th>
              <th className="px-3 py-2 text-right font-normal w-24">7일</th>
              <th className="px-3 py-2 text-right font-normal w-24">30일</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.id}
                className={`border-b border-neutral-100 dark:border-neutral-800 last:border-0 ${r.kind === "slot" ? "bg-neutral-50 dark:bg-neutral-900 font-semibold" : ""} ${r.kind === "old" ? "text-neutral-400" : ""}`}
              >
                <td className={`py-2 pr-3 whitespace-nowrap ${r.sub ? "pl-7" : "pl-3"}`}>{r.sub ? `└ ${r.label}` : r.label}</td>
                <td className="px-3 py-2 text-right tabular-nums">{cell(r.today)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{cell(r.week)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{cell(r.month)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="px-4 py-2 text-[11px] text-neutral-500 border-t border-neutral-100 dark:border-neutral-800">
        쇼핑 글·관리자 화면을 뺀 모든 화면에서 화면을 열 때마다 다음 자리의 배너가 나옵니다 (유행템 자리는 그 안에서 상품도 돌아가며). 관리자 본인·이 기기 제외·검색 로봇은 세지 않아요.
        쿠팡 배너의 실제 수익은 쿠팡 파트너스 화면에서 확인하세요.
      </p>
    </div>
  );
}

// 글별 조회수 (쇼핑·생활정보·블로그 글, 오늘 조회된 글만 — src/lib/post-view-calc.ts todayRows)
function PostViewsTable({ rows, error }: { rows: PostViewRow[]; error: string | null }) {
  const n = (v: number) => v.toLocaleString();
  return (
    <div className="mt-8 rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
      <div className="px-4 py-3 bg-neutral-50 dark:bg-neutral-900 text-sm font-semibold">
        글별 조회수 (쇼핑·생활정보·블로그 · 오늘 조회된 글만)
      </div>
      {error ? (
        <div className="px-4 py-8 text-center text-xs text-red-600">{error}</div>
      ) : rows.length === 0 ? (
        <div className="px-4 py-8 text-center text-xs text-neutral-500">오늘 조회된 글이 아직 없어요.</div>
      ) : (
        <table className="w-full text-sm">
          <thead className="text-xs text-neutral-500">
            <tr className="border-b border-neutral-200 dark:border-neutral-800">
              <th className="px-3 py-2 text-left font-normal">글</th>
              <th className="px-3 py-2 text-right font-normal w-16">오늘</th>
              <th className="px-3 py-2 text-right font-normal w-16">7일</th>
              <th className="px-3 py-2 text-right font-normal w-16">30일</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.path} className="border-b border-neutral-100 dark:border-neutral-800 last:border-0">
                <td className="px-3 py-2">
                  <span className="mr-1.5 rounded bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 text-[11px] text-neutral-600 dark:text-neutral-300">
                    {sectionLabel(r.section)}
                  </span>
                  <a href={r.path} target="_blank" rel="noopener" className="hover:underline">
                    {r.title}
                  </a>
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{n(r.today)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{n(r.week)}</td>
                <td className="px-3 py-2 text-right tabular-nums font-semibold">{n(r.month)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="px-4 py-2 text-[11px] text-neutral-500 border-t border-neutral-100 dark:border-neutral-800">
        관리자 본인·검색 로봇은 세지 않고, 같은 기기·같은 날은 1번만 셉니다. 주소모음 등 다른 페이지는 조회수를 따로 저장하지 않아 여기 없어요.
      </p>
    </div>
  );
}

function RankTable({
  title,
  headLabel,
  emptyHint,
  rows,
}: {
  title: string;
  headLabel: string;
  emptyHint: string;
  rows: Array<{ key: string; label: string; visits: number; uniques: number }>;
}) {
  const max = rows.reduce((m, r) => Math.max(m, r.visits), 0);
  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
      <div className="px-4 py-3 bg-neutral-50 dark:bg-neutral-900 text-sm font-semibold">
        {title}
      </div>
      {rows.length === 0 ? (
        <div className="px-4 py-8 text-center text-xs text-neutral-500">
          {emptyHint}
        </div>
      ) : (
        <table className="w-full text-sm">
          <thead className="text-xs text-neutral-500">
            <tr className="border-b border-neutral-200 dark:border-neutral-800">
              <th className="px-3 py-2 text-left font-normal">{headLabel}</th>
              <th className="px-3 py-2 text-right font-normal w-20">방문</th>
              <th className="px-3 py-2 text-right font-normal w-20">유니크</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const pct = max > 0 ? (r.visits / max) * 100 : 0;
              return (
                <tr
                  key={r.key}
                  className="border-t border-neutral-200 dark:border-neutral-800"
                >
                  <td className="px-3 py-2 relative">
                    <div
                      className="absolute inset-y-0 left-0 bg-blue-500/10"
                      style={{ width: `${pct}%` }}
                    />
                    <span className="relative truncate block max-w-[220px]">
                      {r.label}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {r.visits.toLocaleString()}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-neutral-500">
                    {r.uniques.toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
