#!/usr/bin/env bash
# Asentaa riippuvuudet Claude Coden pilvisessiossa, jotta agentti voi ajaa
# `npm run image:add`, `npm run tags` ja `npm run lint:content` heti.
# Paikallisesti (CLAUDE_CODE_REMOTE != true) skripti ei tee mitään.
set -euo pipefail

[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/..}"

stamp=node_modules/.cloud-setup.sha256
current=$(sha256sum package.json package-lock.json)

if [ -f "$stamp" ] && [ "$(cat "$stamp")" = "$current" ]; then
  exit 0
fi

# Pilviympäristössä on Node 22; package.json pyytää Node 26:ta CI:tä varten.
# Testattu: lint:content, tags, image:add ja koko verify toimivat Node 22:lla.
npm ci --no-audit --no-fund --no-update-notifier --loglevel=error
echo "$current" > "$stamp"
echo "Riippuvuudet asennettu."
