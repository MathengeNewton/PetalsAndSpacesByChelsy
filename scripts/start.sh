#!/usr/bin/env bash
# Start everything on Docker: Postgres, Redis, Minio, API, Admin, Shop, Worker
# No local Node/pnpm required – only Docker.
# Usage: ./scripts/start.sh [--build] [--no-seed]
#   --build   force rebuild images
#   --no-seed skip database seed (default: run seed – creates tenant, admin, sample data)
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

DO_SEED=1
for arg in "$@"; do
  case "$arg" in
    --no-seed) DO_SEED="" ;;
  esac
done

[ -f "$ROOT/.env" ] && set -a && . "$ROOT/.env" && set +a
COMPOSE="docker compose"
[ -f "$ROOT/.env.deploy" ] && COMPOSE="docker compose --env-file $ROOT/.env.deploy"

echo "[start] Building and starting all services (Docker only)..."
$COMPOSE up -d --build postgres redis minio api worker admin_web shop_web

echo ""
echo "[start] Waiting for API (this may take 1–2 min on first run)..."
for i in $(seq 1 90); do
  if $COMPOSE exec -T api node -e "
    require('http').get('http://127.0.0.1:3000/health', r => {
      let d = ''; r.on('data', c => d += c);
      r.on('end', () => process.exit(r.statusCode === 200 ? 0 : 1));
    }).on('error', () => process.exit(1));
  " 2>/dev/null; then
    echo "[start] API is up."
    break
  fi
  [ "$i" -eq 90 ] && { echo "[start] API did not become ready. Check: docker compose logs api"; exit 1; }
  sleep 2
done

if [ -n "$DO_SEED" ]; then
  echo "[start] Seeding database..."
  $COMPOSE exec -T api pnpm run seed
  echo "[start] Seed done. Login: admin@petalsandspaces.com / admin123"
fi

echo ""
echo "[start] All services:"
$COMPOSE ps
echo ""
echo "  Shop:   http://localhost:8000"
echo "  Admin:  http://localhost:8001"
echo "  API:    http://localhost:8002"
echo "  Minio:  http://localhost:8013"
echo ""
echo "  Stop:   docker compose down"
echo "  Logs:   docker compose logs -f admin_web  (or shop_web, api, etc.)"
