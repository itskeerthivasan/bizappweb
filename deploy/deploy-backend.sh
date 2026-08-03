#!/usr/bin/env bash
# Deploy the Node/Express/PostgreSQL backend to app.gbicloud.in.
#
# Usage:
#   deploy/deploy-backend.sh          # build + deploy + migrate (safe, idempotent)
#   deploy/deploy-backend.sh --seed   # also (re)run the demo-data seed script
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=/dev/null
source "$SCRIPT_DIR/config.sh"

SEED=false
for arg in "$@"; do
  [ "$arg" = "--seed" ] && SEED=true
done

echo "==> Packaging backend from $BACKEND_DIR"
TAR="/tmp/bizflow-backend-$$.tar.gz"
tar -czf "$TAR" -C "$BACKEND_DIR" \
  --exclude='node_modules' --exclude='.git' --exclude='.env' \
  --exclude='*.log' --exclude='logs' \
  .

echo "==> Uploading to server"
scp -q "$TAR" "$SERVER_HOST:/tmp/bizflow-backend.tar.gz"
rm -f "$TAR"

echo "==> Installing, migrating, restarting on server"
ssh "$SERVER_HOST" bash <<REMOTE
set -euo pipefail
export PATH="$SERVER_NODE_BIN:\$PATH"

DEST="$BACKEND_REMOTE_DIR"
mkdir -p "\$DEST"
tar -xzf /tmp/bizflow-backend.tar.gz -C "\$DEST"
rm -f /tmp/bizflow-backend.tar.gz
cd "\$DEST"

if [ ! -f .env ]; then
  echo "==> Writing production .env (first deploy only)"
  JWT_SECRET=\$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")
  cat > .env <<ENVFILE
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=$DB_NAME
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD
JWT_SECRET=\$JWT_SECRET
JWT_EXPIRES_IN=7d
PORT=$BACKEND_PORT
NODE_ENV=production
FRONTEND_URL=https://$DOMAIN
SUPER_ADMIN_EMAIL=$SUPER_ADMIN_EMAIL
SUPER_ADMIN_PASSWORD=$SUPER_ADMIN_PASSWORD
SUPER_ADMIN_NAME=$SUPER_ADMIN_NAME
ENVFILE
  chmod 600 .env
fi

echo "==> npm ci --omit=dev"
npm ci --omit=dev

echo "==> Applying schema (idempotent — CREATE TABLE IF NOT EXISTS)"
node src/db/migrate.js

if [ "$SEED" = "true" ]; then
  echo "==> Seeding demo data"
  node src/db/seed.js
fi

mkdir -p logs
chown -R www:www "\$DEST"

echo "==> Restarting backend on port $BACKEND_PORT"
fuser -k $BACKEND_PORT/tcp 2>/dev/null || true
sleep 1
nohup node src/app.js >> logs/app.log 2>&1 &
disown
echo \$! > backend.pid
sleep 2

echo "==> Health check"
if curl -fsS "http://127.0.0.1:$BACKEND_PORT/health"; then
  echo
  echo "Backend is up."
else
  echo "Backend health check FAILED — last 50 log lines:"
  tail -n 50 logs/app.log
  exit 1
fi
REMOTE

echo "==> deploy-backend.sh done"
