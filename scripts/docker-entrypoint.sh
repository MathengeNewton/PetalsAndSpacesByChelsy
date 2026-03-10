#!/bin/sh
# Run pnpm install only when node_modules is missing or empty (e.g. first run with fresh volume).
# This avoids reinstalling on every container start.
set -e
INSTALL_MARK="/app/node_modules/.docker-install-done"
if [ ! -f "$INSTALL_MARK" ]; then
  echo "[entrypoint] First run or empty node_modules: running pnpm install..."
  cd /app && pnpm install --no-frozen-lockfile
  touch "$INSTALL_MARK"
  echo "[entrypoint] Install done."
fi
exec "$@"
