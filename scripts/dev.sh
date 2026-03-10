#!/usr/bin/env bash
# Same as start.sh – everything runs on Docker. No local Node/pnpm.
exec "$(dirname "$0")/start.sh" "$@"
