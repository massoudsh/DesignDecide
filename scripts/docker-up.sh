#!/usr/bin/env bash
# Build and start the Docker stack after making sure:
#   1. the password stored in an existing PostgreSQL volume matches the one
#      Compose uses (otherwise `migrate` fails with Prisma P1000);
#   2. the published web port is free (otherwise Docker fails late with
#      "Bind for 0.0.0.0:3000 failed: port is already allocated").
#
#   bash scripts/docker-up.sh
#
# For a plain `docker compose up -d --build`, run
# `bash scripts/sync-db-password.sh` first (see README).
set -euo pipefail

root_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
env_file="$root_dir/.env"
# shellcheck source=scripts/env-lib.sh
. "$root_dir/scripts/env-lib.sh"

if [ ! -f "$env_file" ]; then
  printf 'No .env found; generating one with a random database password.\n'
  bash "$root_dir/scripts/setup-env.sh"
fi

# Starts db if needed, then runs ALTER USER so an existing volume accepts the
# current password. Data is untouched; the password never appears in argv.
bash "$root_dir/scripts/sync-db-password.sh"

cd "$root_dir"

web_port="$(resolve_env_value "$env_file" WEB_PORT || true)"
web_port="${web_port:-3000}"
case "$web_port" in
  ''|*[!0-9]*)
    printf 'WEB_PORT must be a number between 1 and 65535 (got: %s).\n' "$web_port" >&2
    exit 1
    ;;
esac
if [ "$web_port" -lt 1 ] || [ "$web_port" -gt 65535 ]; then
  printf 'WEB_PORT must be between 1 and 65535 (got: %s).\n' "$web_port" >&2
  exit 1
fi

bind_address="$(resolve_env_value "$env_file" WEB_BIND_ADDRESS || true)"
bind_address="${bind_address:-127.0.0.1}"
case "$bind_address" in
  0.0.0.0|::|localhost) probe_host="127.0.0.1" ;;
  *) probe_host="$bind_address" ;;
esac

port_in_use() {
  if command -v nc >/dev/null 2>&1; then
    nc -z -w 1 "$1" "$2" >/dev/null 2>&1
    return $?
  fi
  (exec 3<>"/dev/tcp/$1/$2") >/dev/null 2>&1
}

if port_in_use "$probe_host" "$web_port"; then
  # Our own running web container is expected to hold the port; compose will
  # recreate it and must not be blocked by this check.
  if [ -z "$(docker compose ps -q web 2>/dev/null || true)" ]; then
    holder="$(docker ps --format '{{.Names}} {{.Ports}}' 2>/dev/null \
      | awk -v port=":${web_port}->" 'index($0, port) { print $1; exit }' || true)"
    printf 'Port %s on %s is already in use' "$web_port" "$probe_host" >&2
    if [ -n "$holder" ]; then
      printf ' by container %s' "$holder" >&2
    fi
    printf '.\n' >&2
    printf 'Stop that service or publish the app on another port:\n' >&2
    printf '  WEB_PORT=3001 npm run docker:up\n' >&2
    printf 'or set WEB_PORT=3001 in .env, then run: docker compose up -d\n' >&2
    exit 1
  fi
fi

exec docker compose up -d --build
