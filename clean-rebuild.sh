#!/usr/bin/env bash
# clean-rebuild.sh
# Stops all containers, prunes unused Docker resources, and spins up the full stack.
# Everything runs in Docker; secrets come from .env files.
# Usage: ./clean-rebuild.sh [--volumes] [--no-detach]
#   --volumes    Also prune volumes (WARNING: deletes postgres, redis, minio data)
#   --no-detach  Run in foreground (see logs) instead of detached

set -e
cd "$(dirname "$0")"

WITH_VOLUMES=false
DETACH=""
for arg in "$@"; do
  case $arg in
    --volumes)   WITH_VOLUMES=true ;;
    --no-detach) DETACH="--no-detach" ;;
  esac
done

echo "=== Cleaning Docker resources ==="

# Stop and remove containers, networks for this project
docker compose down --remove-orphans

# Prune unused containers
docker container prune -f

# Prune unused images (including dangling)
docker image prune -af

# Prune unused networks
docker network prune -f

if [ "$WITH_VOLUMES" = true ]; then
  echo "WARNING: Pruning volumes (database and storage will be reset)"
  docker volume prune -f
fi

echo ""
echo "=== Building images (no cache) ==="
docker compose build --no-cache

echo ""
echo "=== Starting stack ==="
# Docker Compose loads .env from project root if it exists
# API uses services/api/.env via env_file
if [ -n "$DETACH" ]; then
  docker compose up --no-detach
else
  docker compose up -d
  echo ""
  echo "Stack is up. URLs:"
  echo "  Shop:  http://localhost:8000"
  echo "  Admin: http://localhost:8001"
  echo "  API:   http://localhost:8002"
fi
