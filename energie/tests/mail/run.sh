#!/usr/bin/env bash
# Tests locaux uniquement. Base éphémère, aucun accès WordPress.
set -euo pipefail
cd "$(dirname "$0")"
test -f ../../../dist-energie/index.html
tmp=$(mktemp -d)
TEST_DB="$tmp/test.sqlite" php -S 127.0.0.1:19832 mock.php >"$tmp/server.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; rm -f "$tmp/test.sqlite" "$tmp/server.log"; rmdir "$tmp"' EXIT
sleep .4
kill -0 "$pid"
node "${1:-check.cjs}"
