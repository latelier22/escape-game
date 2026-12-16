#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
base=/var/www/mission-energie
link=/home/debian/wp0/mission-energie
[[ ! -e "$link" || ( -L "$link" && "$(readlink "$link")" == "$base/current/www" ) ]]
php energie/tests/rules.php
php -l energie/server/index.php
php -l energie/server/messages.php
test -s dist-energie/index.html
release="$base/releases/$(date -u +%Y%m%d%H%M%S)-$$"
install -d -m 755 "$release/www/assets" "$release/server"
install -m 644 dist-energie/assets/* "$release/www/assets/"
install -m 644 dist-energie/index.html "$release/server/page.html"
install -m 644 energie/server/messages.php energie/server/rules.php "$release/server/"
install -m 644 energie/server/index.php "$release/www/"
old=$(readlink "$base/current" || true)
ln -s "$release" "$base/next-$$"
mv -Tf "$base/next-$$" "$base/current"
if [[ ! -L "$link" ]]; then ln -s "$base/current/www" "$link"; fi
rollback(){
 if [[ -n "$old" ]]; then ln -s "$old" "$base/previous-$$"; mv -Tf "$base/previous-$$" "$base/current"
 elif [[ "$(readlink "$link")" == "$base/current/www" ]]; then unlink "$link"; fi
}
trap rollback ERR
url=https://wp0.latelier22.fr/mission-energie/
test "$(curl -sS -o /dev/null -w '%{http_code}' "$url")" = 302
test "$(curl -sS -o /dev/null -w '%{http_code}' "${url}?api=1")" = 401
for f in dist-energie/assets/*;do curl -fsS "$url${f#dist-energie/}"|cmp - "$f";done
trap - ERR
echo "$release"
