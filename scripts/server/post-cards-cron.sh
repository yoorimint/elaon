#!/usr/bin/env bash
# 15분마다 생활정보 글 맞춤 상품 카드 고르기를 서버 안에서 직접 부른다 (배포 계정 eloan 의 crontab, 매시 11·26·41·56분).
# 설치·갱신은 배포가 한다 (.github/workflows/deploy.yml "Install schedule") — 서버에서 손으로 고치지 않는다.
#
# 왜 서버 안에서: GitHub Actions 예약(매시 41분)이 2026-12-15 까지 한 번도 돌지 않았다. 노션 동기화(ops/notion-cron.sh)와 같은 방식.
# 실제 일은 사이트 API /api/shop/post-cards → scripts/shop/post-cards-run.ts (한 번에 1편 — 쿠팡 검색 시간당 한도).
#
# 비밀값: 노션 예약과 같은 NOTION_CRON_SECRET (.env, 배포가 적어 둠). 명령줄에 안 보이게 curl 설정으로 넘긴다.
# 기록: 시각·응답코드·걸린 시간·결과 한 줄(카드 N · 카드 없음 N · 다음에 다시 N · 오류 N)만 post-cards-cron.log 에 (최근 500줄).
#       운영 점검(ops-check)이 끝부분을 보여 준다.
set -u

APP_DIR="${ELOAN_APP_DIR:-/srv/eloan/app}"
LOG="${ELOAN_CARDS_LOG:-/srv/eloan/post-cards-cron.log}"
URL="${ELOAN_CARDS_URL:-http://127.0.0.1:3100/api/shop/post-cards}"
LOCK="${ELOAN_CARDS_LOCK:-/tmp/eloan-post-cards.lock}"

now="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

# 앞 실행이 아직 돌고 있으면 건너뛴다 (AI 응답이 느리면 길어질 수 있음)
if command -v flock > /dev/null; then
  exec 9> "$LOCK"
  if ! flock -n 9; then
    echo "$now 건너뜀: 앞 실행이 아직 도는 중" >> "$LOG"
    exit 0
  fi
fi

secret="$(grep -m1 '^NOTION_CRON_SECRET=' "$APP_DIR/.env" 2>/dev/null | cut -d= -f2-)"
if [ -z "$secret" ]; then
  echo "$now 실패: .env 에 NOTION_CRON_SECRET 없음" >> "$LOG"
  exit 1
fi

# 글 1편 × (AI 두 번 + 쿠팡 + 사진) — AI 가 막히면 모델마다 시도해 몇 분 걸린다. 15분까지 기다린다 (다음 실행과 겹치면 위 잠금이 건너뜀)
body="$(mktemp)"
status="$(printf 'header = "x-notion-cron-secret: %s"\n' "$secret" | curl -s -m 900 -K - \
  -o "$body" -w '%{http_code} %{time_total}s' \
  -X POST "$URL" -H 'content-type: application/json' -d '{}')" || true
# 응답의 결과 한 줄만 ("summary":"카드 1 · …") — jq·python 없이
summary="$(grep -o '"summary":"[^"]*"' "$body" 2>/dev/null | head -n 1 | cut -d'"' -f4)"
rm -f "$body"
echo "$now ${status:-응답 없음} ${summary}" >> "$LOG"

tail -n 500 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"
case "$status" in 200*) exit 0 ;; *) exit 1 ;; esac
