#!/usr/bin/env bash
# Full deploy: nginx rewrite conf + backend + frontend, then verify.
#
# Usage:
#   deploy/deploy.sh          # normal deploy
#   deploy/deploy.sh --seed   # also (re)run backend demo-data seed
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=/dev/null
source "$SCRIPT_DIR/config.sh"

echo "==> Writing nginx rewrite conf"
ssh "$SERVER_HOST" bash <<REMOTE
set -euo pipefail
cat > /www/server/panel/vhost/rewrite/$DOMAIN.conf <<'NGINX'
# Managed by deploy/deploy.sh in the bizflow-frontend repo — do not hand-edit,
# regenerate via that script instead.

# Backend + frontend source/build dirs are not web-servable.
location ^~ /backend {
    deny all;
    return 404;
}
location ^~ /frontend {
    deny all;
    return 404;
}

location /api {
    proxy_cache off;
    proxy_pass http://127.0.0.1:$BACKEND_PORT;
    proxy_http_version 1.1;
    proxy_set_header Upgrade \$http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host \$http_host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Host \$http_host;
    proxy_set_header X-Forwarded-Proto \$scheme;
}

# Static SPA — serve prebuilt assets, fall back to index.html for client-side routes.
location / {
    try_files \$uri \$uri/ /index.html;
}
NGINX

nginx -t
nginx -s reload
echo "nginx rewrite conf applied and reloaded."
REMOTE

"$SCRIPT_DIR/deploy-backend.sh" "$@"
"$SCRIPT_DIR/deploy-frontend.sh"

echo "==> Verifying public endpoints"
set +e
echo "--- GET https://$DOMAIN/ ---"
curl -fsS -o /dev/null -w "HTTP %{http_code}\n" "https://$DOMAIN/"
echo "--- GET https://$DOMAIN/api/__deploy_check__ (proxied to backend, expect JSON 404) ---"
curl -sS "https://$DOMAIN/api/__deploy_check__"; echo
set -e

echo "==> Full deploy complete: https://$DOMAIN"
