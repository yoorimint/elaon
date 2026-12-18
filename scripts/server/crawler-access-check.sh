#!/bin/bash
# 검색 로봇(네이버 Yeti 등)이 서버까지 오는지 확인 — 읽기만 한다. 운영 점검(ops-check) '로봇접속' 이 ssh 로 실행.
#  1) 서버 설정: 배포 계정 권한, nginx 접속 기록 권한(2026-12-18: root·adm 전용이라 못 읽음), 로봇을 막는 설정이 있는지
#  2) 앱이 남긴 검색 로봇 방문 기록(서비스 journal)을 날짜·검색엔진·구역별로 센다
# 결과가 공개 로그에 찍히므로 IP 는 찍지 않고 개수와 우리 사이트 경로만 찍는다.
set -u

echo "--- 배포 계정: $(id -un) / 그룹: $(id -Gn)"
echo "--- sudo 로 허용된 명령:"; sudo -n -l 2>/dev/null | sed -n '/may run/,$p' || echo "(확인 불가)"

echo "--- nginx 접속 기록 파일 권한:"
ls -ld /var/log/nginx 2>&1
ls -l /var/log/nginx 2>&1 | awk '{print $1, $3, $4, $NF}' | head -8

# 사이트 설정에서 로봇을 막거나 속도를 제한하는 줄, 접속 기록 위치, 앱에 넘기는 머리말
echo "--- nginx 설정 (eloan 관련 파일에서 차단·제한·기록·머리말 줄만):"
files=$(grep -rlE "eloan\.kr|127\.0\.0\.1:3100" /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null)
if [ -z "$files" ]; then echo "(eloan 설정 파일을 못 찾음 또는 읽기 권한 없음)"; fi
for f in $files; do
  echo "[$f]"
  grep -nE "access_log|error_log|deny|allow |limit_req|limit_conn|http_user_agent|geo|return [45]|proxy_cache|proxy_set_header|listen|server_name" "$f" | sed 's/^/   /'
done
echo "[nginx.conf 공통]"; grep -nE "access_log|limit_req|limit_conn|deny|geo|http_user_agent|include" /etc/nginx/nginx.conf 2>&1 | sed 's/^/   /'

echo "--- 방화벽·차단 도구:"
echo "fail2ban=$(systemctl is-active fail2ban 2>/dev/null) ufw=$(systemctl is-active ufw 2>/dev/null)"
for f in /etc/fail2ban/jail.local /etc/fail2ban/jail.d/*.conf; do
  [ -e "$f" ] || continue
  if [ -r "$f" ]; then echo "[$f]"; grep -vE "^\s*(#|$)" "$f" | grep -iE "^\[|enabled|filter|maxretry|bantime|findtime|logpath" | sed 's/^/   /'; else echo "읽기 권한 없음: $f"; fi
done
ls /etc/fail2ban/filter.d 2>/dev/null | grep -iE "bot|nginx|req|limit" | tr "\n" " "; echo

# 앱(서비스 eloan)이 남기는 출력을 배포 계정이 읽을 수 있는지 — 읽히면 앱에서 로봇 방문을 한 줄씩 남겨 여기서 센다
echo "--- 서비스 설정:"; systemctl cat eloan 2>/dev/null | grep -E "^(User|Group|ExecStart|WorkingDirectory|EnvironmentFile|Environment|StandardOutput|StandardError)=" | sed 's/=.*SECRET.*/=(가림)/'
echo "--- 서비스 출력 기록(journal) 읽기: $(journalctl -u eloan --no-pager -q 2>/dev/null | wc -l)줄 / 가장 오래된 줄 시각: $(journalctl -u eloan --no-pager -q -o short-iso 2>/dev/null | head -1 | cut -d' ' -f1)"

# ---------- 앱이 남긴 검색 로봇 방문 기록 (src/lib/crawler-visit.ts — 줄 모양: "crawler-visit <검색엔진> <경로> <IP>") ----------
MARK="crawler-visit"
DAYS=14
visits="$(mktemp)"; trap 'rm -f "$visits"' EXIT
# 날짜(한국시간) 검색엔진 경로 IP 시각
journalctl -u eloan --no-pager -q -o short-iso --since "-${DAYS}days" 2>/dev/null | awk -v m="$MARK" '
  { for (i = 2; i <= NF - 3; i++) if ($i == m) { print substr($1, 1, 10), $(i+1), $(i+2), $(i+3), substr($1, 12, 5); break } }' > "$visits"

echo "--- 검색 로봇 방문 기록 (최근 ${DAYS}일, 앱이 남긴 줄): $(wc -l < "$visits")건"
if [ ! -s "$visits" ]; then
  echo "(아직 기록 없음 — 이 기능을 배포한 뒤부터 쌓인다)"
  exit 0
fi

echo "[날짜별 방문 수]"
awk '{ n[$1" "$2]++; d[$1]; b[$2] } END { for (x in d) { line = x; for (y in b) line = line "  " y " " (n[x" "y] + 0); print line } }' "$visits" | sort | sed 's/^/   /'

# 구역 = 경로 첫 마디 (/shop/abc → /shop). 네이버가 어느 구역을 읽으러 오는지
echo "[검색엔진·구역별 방문 수]"
awk '{ split($3, p, "/"); s = "/" p[2]; n[$2" "s]++ } END { for (k in n) print k, n[k] }' "$visits" | sort -k1,1 -k3,3nr | sed 's/^/   /'

# 사칭 가려내기: IP 를 거꾸로 찾은 이름이 그 검색엔진 것인지 (IP 는 찍지 않고 개수만). IP 종류가 많으면 앞 80개만 확인
echo "[진짜 로봇인지 — IP 역방향 이름 확인]"
naver_real_ips=""
for bot in naver google bing daum; do
  case "$bot" in naver) own='\.naver\.com\.?$' ;; google) own='\.(googlebot|google)\.com\.?$' ;; bing) own='\.search\.msn\.com\.?$' ;; daum) own='\.(daum|kakao)\.(net|com)\.?$' ;; esac
  total=$(awk -v b="$bot" '$2 == b' "$visits" | wc -l)
  [ "$total" -gt 0 ] || continue
  real_ips=""; checked=0; noip=$(awk -v b="$bot" '$2 == b && $4 == "-"' "$visits" | wc -l)
  for ip in $(awk -v b="$bot" '$2 == b && $4 != "-" { print $4 }' "$visits" | sort -u | head -80); do
    checked=$((checked + 1))
    name=$(getent hosts "$ip" 2>/dev/null | awk '{ print $2 }')
    if echo "$name" | grep -qiE "$own"; then real_ips="$real_ips $ip"; fi
  done
  real=$(awk -v b="$bot" -v ips="$real_ips" 'BEGIN { split(ips, a, " "); for (i in a) ok[a[i]] = 1 } $2 == b && ($4 in ok)' "$visits" | wc -l)
  echo "   $bot: 전체 ${total}건 중 진짜로 확인 ${real}건 (IP ${checked}종 확인, IP 없는 줄 ${noip}건)"
  [ "$bot" = naver ] && naver_real_ips="$real_ips"
done

# 아래 두 목록은 진짜로 확인된 네이버 로봇만 (이름만 흉내 낸 요청은 뺀다 — 색인 원인을 가리는 근거라서)
real_naver="$(mktemp)"; trap 'rm -f "$visits" "$real_naver"' EXIT
awk -v ips="${naver_real_ips:-}" 'BEGIN { split(ips, a, " "); for (i in a) ok[a[i]] = 1 } $2 == "naver" && ($4 in ok)' "$visits" > "$real_naver"
echo "[진짜 네이버 로봇 최근 방문 20건 (한국시간, 경로만)]"
if [ -s "$real_naver" ]; then awk '{ print "   " $1, $5, $3 }' "$real_naver" | tail -n 20; else echo "   (없음)"; fi
echo "[진짜 네이버 로봇이 읽은 쇼핑·생활글·블로그 글 수 (서로 다른 주소)]"
awk '$3 ~ /^\/(shop|info|blog)\/[^\/]+$/ { split($3, p, "/"); u[$3] = p[2]; c++ } END { for (k in u) n[u[k]]++; for (s in n) print "   /" s ": " n[s] "편"; if (!c) print "   (없음)" }' "$real_naver"
