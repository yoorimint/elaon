#!/bin/bash
# 검색 로봇(네이버 Yeti 등)이 서버까지 오는지 확인 — 읽기만 한다. 운영 점검(ops-check) '로봇접속' 이 ssh 로 실행.
# 결과가 공개 로그에 찍히므로 방문자 IP·전체 주소는 찍지 않고 개수만 찍는다.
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
echo "--- /srv/eloan 쓰기 권한(앱 계정): $(ls -ld /srv/eloan | awk '{print $1, $3, $4}')"

# 읽을 수 있는 접속 기록이 있으면 로봇별 방문 수만 (IP·주소 없음)
echo "--- 읽을 수 있는 접속 기록에서 로봇 방문 수:"
found=0
for f in /var/log/nginx/*access*.log /var/log/nginx/*access*.log.1; do
  [ -r "$f" ] || continue
  found=1
  echo "[$f] 전체 $(wc -l < "$f")줄 · Yeti $(grep -c 'Yeti' "$f") · Googlebot $(grep -c 'Googlebot' "$f") · bingbot $(grep -c 'bingbot' "$f")"
done
[ "$found" = 1 ] || echo "(읽을 수 있는 접속 기록 없음)"
