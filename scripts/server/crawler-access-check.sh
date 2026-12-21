#!/bin/bash
# 검색 로봇(네이버 Yeti 등)이 서버까지 오는지 확인 — 읽기만 한다. 운영 점검(ops-check) '로봇접속' 이 ssh 로 실행.
#  서버 설정만 본다: 배포 계정 권한, nginx 접속 기록 권한(2026-12-18: root·adm 전용이라 못 읽음), 로봇을 막는 설정이 있는지.
#  로봇이 실제로 얼마나 오는지는 관리자 통계 화면 "검색 로봇 방문" 카드에서 본다 (앱이 남긴 기록 — src/lib/crawler-visit.ts).
# 결과가 공개 로그에 찍히므로 IP 는 찍지 않는다.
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

# 앱이 남긴 검색 로봇 방문 줄 (src/lib/crawler-visit.ts — "crawler-visit <검색엔진> <경로> <IP> [prefetch]").
# 끝에 prefetch 가 붙은 줄은 페이지를 읽은 것이 아니라 메뉴 링크 미리받기라, 구역·글 주소 집계에서 빼고 건수만 찍는다.
# 자세한 집계는 관리자 통계 화면 "검색 로봇 방문" 카드(로그인 필요)에 있고, 여기서는 운영자가 로그인 없이 볼 수 있게
# 진짜 네이버 로봇(IP 역방향 이름이 naver.com)이 읽은 곳만 간단히 찍는다. IP 는 찍지 않는다.
visits="$(mktemp)"; trap 'rm -f "$visits"' EXIT
journalctl -u eloan --no-pager -q -o short-iso --since "-14days" 2>/dev/null | awk '
  { for (i = 2; i <= NF - 3; i++) if ($i == "crawler-visit") { print substr($1, 1, 16), $(i+1), $(i+2), $(i+3), ($(i+4) == "prefetch" ? "prefetch" : "page"); break } }' > "$visits"
echo "--- 검색 로봇 방문 줄 (최근 14일, 사칭 포함): $(wc -l < "$visits")건 / 첫 줄 $(head -1 "$visits" | cut -d" " -f1) / 검색엔진별: $(awk '{ n[$2]++ } END { for (k in n) printf "%s %d  ", k, n[k] }' "$visits")"
real_ips=""
for ip in $(awk '$2 == "naver" && $4 != "-" { print $4 }' "$visits" | sort -u | head -80); do
  getent hosts "$ip" 2>/dev/null | awk '{ print $2 }' | grep -qiE '\.naver\.com\.?$' && real_ips="$real_ips $ip"
done
naver="$(mktemp)"; trap 'rm -f "$visits" "$naver"' EXIT
all_naver="$(mktemp)"; trap 'rm -f "$visits" "$naver" "$all_naver"' EXIT
awk -v ips="$real_ips" 'BEGIN { split(ips, a, " "); for (i in a) ok[a[i]] = 1 } $2 == "naver" && ($4 in ok)' "$visits" > "$all_naver"
awk '$5 != "prefetch"' "$all_naver" > "$naver"
echo "--- 진짜 네이버 로봇: 읽은 페이지 $(wc -l < "$naver")건 + 미리받기 $(( $(wc -l < "$all_naver") - $(wc -l < "$naver") ))건 (이름만 네이버인 요청 $(( $(awk '$2 == "naver"' "$visits" | wc -l) - $(wc -l < "$all_naver") ))건 제외)"
echo "[구역별]"; awk '{ split($3, p, "/"); k = (p[2] == "" ? "/" : "/" p[2]) (p[3] != "" && p[2] ~ /^(shop|info|blog)$/ ? "/<글·쪽>" : ""); n[k]++ } END { for (k in n) print "   " n[k], k }' "$naver" | sort -k1,1nr
echo "[읽은 글 주소 (서로 다른 것)]"; awk '$3 ~ /^\/(shop|info|blog)\/[^\/]+$/ && $3 !~ /rss\.xml$/ { print "   " $3 }' "$naver" | sort -u | head -40
echo "[최근 25건]"; tail -n 25 "$naver" | awk '{ print "   " $1, $3 }'

# 위에서 뺀 "이름만 네이버"가 정말 남인지 — IP 대신 번호로, 역방향 이름은 끝 두 마디만 찍는다.
# IP 를 80개까지만 확인하므로, 그보다 많으면 진짜 로봇을 놓쳤을 수 있다 → 전체 IP 수도 같이 찍는다.
echo "--- 네이버라고 한 IP 종류: $(awk '$2 == "naver" && $4 != "-" { print $4 }' "$visits" | sort -u | wc -l)개 (확인 상한 80) / IP 없는 줄 $(awk '$2 == "naver" && $4 == "-"' "$visits" | wc -l)건"
echo "[제외된 요청이 많은 IP 12개: 건수 · 미리받기 · 이름 · 첫 시각~끝 시각 · 많이 연 구역]"
awk -v ips="$real_ips" 'BEGIN { split(ips, a, " "); for (i in a) ok[a[i]] = 1 } $2 == "naver" && !($4 in ok) { print $4 }' "$visits" | sort | uniq -c | sort -k1,1nr | head -12 | while read -r n ip; do
  name="$(timeout 3 getent hosts "$ip" 2>/dev/null | awk '{ print $2; exit }' | awk -F. '{ print (NF > 1 ? $(NF-1) "." $NF : "이름 없음") }')"
  awk -v ip="$ip" -v n="$n" -v name="${name:-이름 없음}" '$2 == "naver" && $4 == ip { if (!f) f = $1; l = $1; if ($5 == "prefetch") pre++; split($3, p, "/"); k[(p[2] == "" ? "/" : "/" p[2])]++ }
    END { s = ""; for (j = 0; j < 4; j++) { b = ""; for (x in k) if (b == "" || k[x] > k[b]) b = x; if (b == "") break; s = s " " b "=" k[b]; delete k[b] } print "   " n, "미리 " pre + 0, name, f "~" l, s }' "$visits"
done
echo "[날짜별 진짜 네이버가 읽은 페이지]"; awk '{ n[substr($1, 1, 10)]++ } END { for (k in n) print "   " k, n[k] }' "$naver" | sort
echo "[진짜 네이버가 robots·사이트맵·RSS 를 가져간 시각]"; awk '$3 ~ /(robots\.txt|sitemap\.xml|rss\.xml)$/ { print "   " $1, $3 }' "$all_naver" | tail -15
