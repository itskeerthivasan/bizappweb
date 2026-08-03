#!/usr/bin/env bash
# Build and deploy the Vite/React SPA to app.gbicloud.in.
#
# The app is a static SPA (Vite build output, no SSR) so it is served directly
# by nginx from the site docroot — there is no Node process for the frontend.
# Source + build tooling live in $FRONTEND_REMOTE_DIR ("<docroot>/frontend"),
# blocked from direct web access by the nginx rewrite conf; only the built
# dist/ contents are copied up into the docroot root, where nginx serves them.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=/dev/null
source "$SCRIPT_DIR/config.sh"

echo "==> Packaging frontend from $FRONTEND_DIR"
TAR="/tmp/bizflow-frontend-$$.tar.gz"
tar -czf "$TAR" -C "$FRONTEND_DIR" \
  --exclude='node_modules' --exclude='.git' --exclude='dist' \
  --exclude='.env.local' --exclude='deploy/secrets.sh' \
  .

echo "==> Uploading to server"
scp -q "$TAR" "$SERVER_HOST:/tmp/bizflow-frontend.tar.gz"
rm -f "$TAR"

echo "==> Installing, building, publishing on server"
ssh "$SERVER_HOST" bash <<REMOTE
set -euo pipefail
export PATH="$SERVER_NODE_BIN:\$PATH"

DEST="$FRONTEND_REMOTE_DIR"
mkdir -p "\$DEST"
tar -xzf /tmp/bizflow-frontend.tar.gz -C "\$DEST"
rm -f /tmp/bizflow-frontend.tar.gz
cd "\$DEST"

echo "VITE_API_URL=https://$DOMAIN" > .env.production

echo "==> npm install"
# npm ci is avoided here: the lockfile was generated on Windows and its
# platform-specific optional deps (rollup/esbuild native binaries) don't
# satisfy npm ci's strict check on Linux. npm install resolves them fine.
npm install

echo "==> npm run build"
npm run build

echo "==> Publishing dist/ to docroot"
rsync -a --delete \
  --exclude='.user.ini' --exclude='.htaccess' \
  --exclude='404.html' --exclude='502.html' \
  --exclude='.well-known' --exclude='backend' --exclude='frontend' \
  dist/ "$DOCROOT/"

find "$DOCROOT" -maxdepth 1 -mindepth 1 \
  ! -name '.user.ini' ! -name backend ! -name frontend \
  ! -name '404.html' ! -name '502.html' ! -name '.htaccess' ! -name '.well-known' \
  -exec chown -R www:www {} +

chown -R www:www "\$DEST"

echo "Frontend published."
REMOTE

echo "==> deploy-frontend.sh done"
