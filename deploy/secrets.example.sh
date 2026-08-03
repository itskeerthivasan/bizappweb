#!/usr/bin/env bash
# Copy to deploy/secrets.sh (gitignored) and fill in real values.
# These are only used to seed the backend's production .env on FIRST deploy —
# once /www/wwwroot/app.gbicloud.in/backend/.env exists on the server, it is
# never overwritten by redeploys, so changing these values here later has no
# effect unless you delete the remote .env first.

DB_PASSWORD="change-me"
SUPER_ADMIN_EMAIL="admin@bizflow.in"
SUPER_ADMIN_PASSWORD="change-me"
SUPER_ADMIN_NAME="BizFlow Admin"
