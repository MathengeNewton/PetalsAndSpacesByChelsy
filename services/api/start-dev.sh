#!/bin/sh
set -e
# Only run full install when node_modules is missing (e.g. first run with fresh volume)
INSTALL_MARK="/app/node_modules/.docker-install-done"
if [ ! -f "$INSTALL_MARK" ]; then
  echo "[api] First run: pnpm install..."
  cd /app && pnpm install --no-frozen-lockfile
  pnpm rebuild bcrypt 2>/dev/null || true
  mkdir -p /app/packages/shared/node_modules
  ZOD_PATH=$(find /app/node_modules/.pnpm -name 'zod@*' -type d 2>/dev/null | head -1)
  if [ -n "$ZOD_PATH" ] && [ ! -e /app/packages/shared/node_modules/zod ]; then
    ln -sf "${ZOD_PATH}/node_modules/zod" /app/packages/shared/node_modules/zod
  fi
  touch "$INSTALL_MARK"
  echo "[api] Install done."
fi

cd /app/services/api
pnpm exec prisma generate --schema=./prisma/schema.prisma
pnpm exec prisma migrate deploy
exec npx ts-node-dev --respawn --transpile-only src/main.ts
