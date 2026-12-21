"use client";

// 관리자 "검색 로봇 방문" 카드 (/admin 통계 화면): 네이버·구글·Bing·다음 로봇이 실제로 와서 무엇을 읽는지.
//  - 왜: 글이 검색에 안 잡힐 때 "로봇이 글까지 안 온다(수집 문제)"와 "와서 읽고도 안 넣는다(글 품질 문제)"를 가르는 근거.
//  - 진짜 로봇만 센다 (IP 역방향 이름 확인 — 이름만 흉내 낸 요청은 "확인 안 됨"으로 따로).
// 데이터: GET /api/admin/crawlers (src/lib/crawler-report.ts, 서버 10분 캐시 — "새로고침"은 캐시 무시)

import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { fetchCrawlerReport } from "@/lib/crawler-client";
import type { CrawlerReport, CrawlerReportResult } from "@/lib/crawler-report";
import { timeAgo } from "@/lib/time-ago";

const num = (n: number) => n.toLocaleString("ko-KR");
const kstTime = (iso: string) =>
  new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" });

// 맨 위 한 줄 결론: 진짜 네이버 로봇이 글(쇼핑·생활글·블로그)을 읽었는지
function verdict(r: CrawlerReport): { text: string; tone: string } {
  const naver = r.engines.find((e) => e.engine === "naver");
  const posts = r.naverAreas.filter((a) => a.posts !== null).reduce((sum, a) => sum + (a.posts ?? 0), 0);
  if (!naver || naver.real === 0) {
    return { text: `최근 ${r.days}일 동안 확인된 네이버 로봇 방문이 없어요.`, tone: "bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200" };
  }
  if (posts === 0) {
    return {
      text: `네이버 로봇이 ${num(naver.real)}번 왔지만 쇼핑·생활글·블로그 글은 읽지 않았어요 — 글까지 오는 길(수집 요청·사이트맵·링크)을 봐야 해요.`,
      tone: "bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
    };
  }
  return {
    text: `네이버 로봇이 글 ${num(posts)}편을 읽었어요 — 그런데도 검색에 안 나오면 수집이 아니라 글 내용 쪽 문제예요.`,
    tone: "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
  };
}

function Report({ r }: { r: CrawlerReport }) {
  const v = verdict(r);
  const th = "px-2 py-1.5 text-left font-semibold text-neutral-500";
  const td = "px-2 py-1.5 tabular-nums";
  return (
    <div className="mt-3 space-y-4 text-sm">
      <p className={`rounded-lg px-3 py-2 ${v.tone}`}>{v.text}</p>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {r.engines.map((e) => (
          <div key={e.engine} className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
            <div className="text-xs font-semibold text-neutral-500">{e.name}</div>
            <div className="mt-1 text-xl font-bold tabular-nums">{num(e.real)}번</div>
            <div className="mt-0.5 text-[11px] text-neutral-500">
              {e.lastRealAt ? `마지막 ${timeAgo(e.lastRealAt)}` : "방문 없음"}
              {e.unverified > 0 && ` · 확인 안 됨 ${num(e.unverified)}`}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <h3 className="mb-1 text-xs font-semibold text-neutral-500">네이버 로봇이 읽은 곳</h3>
          <table className="w-full text-xs">
            <tbody>
              {r.naverAreas.map((a) => (
                <tr key={a.key} className="border-t border-neutral-100 dark:border-neutral-800">
                  <td className="px-2 py-1.5">{a.name}</td>
                  <td className={`${td} text-right`}>
                    {num(a.visits)}번{a.posts !== null && <span className="text-neutral-500"> · 글 {num(a.posts)}편</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {r.naverPrefetch > 0 && (
            <p className="mt-1 px-2 text-[11px] text-neutral-500">
              메뉴 링크 미리받기 {num(r.naverPrefetch)}번은 읽은 것이 아니라 위 숫자에서 뺐어요.
            </p>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="mb-1 text-xs font-semibold text-neutral-500">네이버 로봇 최근 방문</h3>
          {r.naverRecent.length === 0 ? (
            <p className="px-2 py-1.5 text-xs text-neutral-500">아직 없어요.</p>
          ) : (
            <ul className="text-xs">
              {r.naverRecent.map((x, i) => (
                <li key={`${x.at}-${i}`} className="flex gap-2 border-t border-neutral-100 px-2 py-1.5 dark:border-neutral-800">
                  <span className="shrink-0 tabular-nums text-neutral-500">{kstTime(x.at)}</span>
                  <span className="min-w-0 truncate">{x.path}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {r.byDay.length > 0 && (
        <div className="overflow-x-auto">
          <h3 className="mb-1 text-xs font-semibold text-neutral-500">날짜별 방문 수 (한국시간)</h3>
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className={th}>날짜</th>
                {r.engines.map((e) => (
                  <th key={e.engine} className={`${th} text-right`}>
                    {e.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {r.byDay.map((d) => (
                <tr key={d.day} className="border-t border-neutral-100 dark:border-neutral-800">
                  <td className={td}>{d.day}</td>
                  {r.engines.map((e) => (
                    <td key={e.engine} className={`${td} text-right`}>
                      {num(d.counts[e.engine])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs leading-relaxed text-neutral-500">
        최근 {r.days}일{r.since && ` (기록 시작 ${kstTime(r.since)})`}. IP 로 진짜 검색 로봇인지 확인한 방문만 세요. &lsquo;확인 안 됨&rsquo;은 이름만 로봇인
        요청이에요.{r.skippedIps > 0 && ` IP ${num(r.skippedIps)}종은 너무 많아 확인하지 않았어요.`} 방문은 &lsquo;읽으러 왔다&rsquo;는 뜻이고, 검색에 넣을지는 검색엔진이
        따로 정해요.
      </p>
    </div>
  );
}

export function AdminCrawlerCard() {
  const [result, setResult] = useState<CrawlerReportResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (fresh: boolean) => {
    setBusy(true);
    setError(null);
    try {
      setResult(await fetchCrawlerReport(fresh));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const failure = error ?? (result && !result.ok ? result.error : null);

  return (
    <section className="mt-8 rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">검색 로봇 방문</h2>
        <div className="flex items-center gap-2 text-xs text-neutral-500">
          {result && <span>측정 {timeAgo(result.measuredAt)}</span>}
          <button
            onClick={() => load(true)}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-full border border-neutral-300 px-3 py-1 font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
            새로고침
          </button>
        </div>
      </div>
      {failure && <p className="mt-2 text-xs text-red-600 dark:text-red-400">로봇 방문 기록을 못 불러왔어요: {failure}</p>}
      {!result && !error && <p className="mt-2 text-xs text-neutral-500">불러오는 중…</p>}
      {result?.ok && <Report r={result} />}
    </section>
  );
}
