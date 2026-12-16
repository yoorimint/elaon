"""주소모음(/picks) 방문 집계 — 운영 점검 '주소모음통계' 단계에서 쓴다 (.github/workflows/ops-check.yml).

입력: 환경변수 SUPABASE_URL·SERVICE_KEY 가 있으면 최근 30일 site_visits 를 1000줄씩 나눠 직접 읽고,
      없으면 표준 입력의 JSON 배열 [{visited_date, landing_path, referrer}, ...] 을 쓴다 (테스트용).
출력: 전체 대비 주소모음 첫 화면 방문 수, 분류별·상세 페이지별 상위, 유입 도메인 (숫자·주소만).
주의: site_visits 는 "하루 첫 화면"만 남기므로, 다른 화면에서 들어와 주소모음으로 옮겨 간 방문은 안 잡힌다.
"""

import collections
import datetime
import json
import os
import sys
import urllib.request

# 상세 페이지 순위를 몇 개까지 찍을지 — 사실 재확인 순서를 정할 때 쓴다 (주소·숫자만 출력)
DETAIL_TOP = 80

PAGE = 1000  # PostgREST 한 번 응답 최대 줄 수


# 12/16 부터 방문 기록이 로봇을 빼고, 주소 없는 앱 유입을 "app://naver" 처럼 남긴다 (src/lib/visit-source.ts).
# 그 전 기록은 로봇·앱이 "(직접·알 수 없음)"에 섞여 있어, 이 날짜 이후만 따로 한 번 더 찍는다.
SPLIT_FROM = "2026-12-17"
APP_NAMES = {"naver": "네이버앱", "kakaotalk": "카카오톡", "daum": "다음앱", "instagram": "인스타그램",
             "facebook": "페이스북", "band": "밴드", "line": "라인"}


def domain(url: str | None) -> str:
    if url and url.startswith("app://"):
        name = url[len("app://"):].split("/")[0]
        return f"(앱) {APP_NAMES.get(name, name)}"
    if not url or url.count("/") < 2:
        return "(직접·알 수 없음)"
    return url.split("/")[2]


def summarize(rows: list[dict]) -> list[str]:
    out: list[str] = []
    picks = [r for r in rows if (r.get("landing_path") or "").startswith("/picks")]
    days = sorted({r["visited_date"] for r in rows})
    span = f"{days[0]} ~ {days[-1]}" if days else "기록 없음"
    out.append(f"기간 {span} · 전체 방문 {len(rows)} · 주소모음으로 들어온 방문 {len(picks)}")

    def part(p: str, n: int) -> str:
        return "/" + "/".join(p.strip("/").split("/")[:n])

    out.append("\n[분류별]")
    for k, n in collections.Counter(part(r["landing_path"], 2) for r in picks).most_common(15):
        out.append(f"  {k}: {n}")
    out.append(f"\n[상세 페이지 상위 {DETAIL_TOP}]")
    detail = [r for r in picks if r["landing_path"].strip("/").count("/") >= 2]
    for k, n in collections.Counter(part(r["landing_path"], 3) for r in detail).most_common(DETAIL_TOP):
        out.append(f"  {k}: {n}")
    out.append("\n[유입 도메인]")
    for k, n in collections.Counter(domain(r.get("referrer")) for r in picks).most_common(10):
        out.append(f"  {k}: {n}")
    recent = [r for r in picks if r["visited_date"] >= SPLIT_FROM]
    if recent:
        out.append(f"\n[유입 도메인 — {SPLIT_FROM} 부터 (로봇 제외·앱 구분 후), {len(recent)}건]")
        for k, n in collections.Counter(domain(r.get("referrer")) for r in recent).most_common(12):
            out.append(f"  {k}: {n}")
    out.append("\n[날짜별 주소모음 방문]")
    for d, n in sorted(collections.Counter(r["visited_date"] for r in picks).items()):
        out.append(f"  {d}: {n}")
    return out


def fetch_rows(base: str, key: str, days: int = 30) -> list[dict] | str:
    since = (datetime.datetime.utcnow() + datetime.timedelta(hours=9) - datetime.timedelta(days=days)).date().isoformat()
    rows: list[dict] = []
    while True:
        url = (f"{base}/rest/v1/site_visits?select=visited_date,landing_path,referrer"
               f"&visited_date=gte.{since}&order=visited_date,client_id&limit={PAGE}&offset={len(rows)}")
        req = urllib.request.Request(url, headers={"apikey": key, "Authorization": f"Bearer {key}"})
        with urllib.request.urlopen(req, timeout=30) as res:
            page = json.load(res)
        if not isinstance(page, list):
            return str(page)[:200]
        rows += page
        if len(page) < PAGE:
            return rows


if __name__ == "__main__":
    base, key = os.environ.get("SUPABASE_URL"), os.environ.get("SERVICE_KEY")
    data = fetch_rows(base, key) if base and key else json.load(sys.stdin)
    if not isinstance(data, list):
        print("방문 기록 읽기 실패:", str(data)[:200])
        sys.exit(0)
    print("\n".join(summarize(data)))
