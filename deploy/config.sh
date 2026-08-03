#!/usr/bin/env bash
# Shared configuration for deploy scripts. Sourced, not executed directly.

SERVER_HOST="root@195.250.20.52"
SERVER_NODE_BIN="/www/server/nodejs/v24.14.0/bin"
DOMAIN="app.gbicloud.in"
DOCROOT="/www/wwwroot/$DOMAIN"

BACKEND_REMOTE_DIR="$DOCROOT/backend"
FRONTEND_REMOTE_DIR="$DOCROOT/frontend"
BACKEND_PORT=4002

DB_NAME="bizflow_db"
DB_USER="bizflow_db_user"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
BACKEND_DIR="${BACKEND_DIR_OVERRIDE:-$(cd "$FRONTEND_DIR/../biz_app-backend" && pwd)}"

if [ -f "$SCRIPT_DIR/secrets.sh" ]; then
  # shellcheck source=/dev/null
  source "$SCRIPT_DIR/secrets.sh"
else
  echo "Missing deploy/secrets.sh — copy deploy/secrets.example.sh and fill in real values." >&2
  exit 1
fi
