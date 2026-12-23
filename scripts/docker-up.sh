#!/usr/bin/env bash
# Build and start the Docker stack after making sure the password stored in an
# existing PostgreSQL volume matches the one Compose uses. Without this, a
# volume created by an earlier .env makes `migrate` fail with Prisma P1000.
#
#   bash scripts/docker-up.sh
#
# For a plain `docker compose up -d --build`, run
# `bash scripts/sync-db-password.sh` first (see README).
set -euo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
env_file="$root_dir/.env"

if [ ! -f "$env_file" ]; then
  printf 'No .env found; generating one with a random database password.\n'
  bash "$root_dir/scripts/setup-env.sh"
fi

# Starts db if needed, then runs ALTER USER so an existing volume accepts the
# current password. Data is untouched; the password never appears in argv.
bash "$root_dir/scripts/sync-db-password.sh"

cd "$root_dir"
exec docker compose up -d --build
