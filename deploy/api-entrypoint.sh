#!/bin/sh
# Schema work happens here rather than in main.ts: the built bundle carries no
# migration classes, so the CLI is the only thing that can apply them.
set -e

cd /app/packages/pokemon-user-backend

if [ "$DB_RESET" = "true" ]; then
  echo "DB_RESET=true, dropping the schema and rerunning every migration"
  pnpm exec mikro-orm migration:fresh
else
  pnpm exec mikro-orm migration:up
fi

exec node dist/main.js
