# Shared helpers for reading the deployment .env without printing secrets.
# Sourced by scripts/setup-env.sh and scripts/sync-db-password.sh.
#
# Resolution order mirrors docker compose: a non-empty shell environment
# variable wins over the .env file. Values are never echoed.
#
# Everything here must work with the system bash 3.2 and BSD awk on macOS as
# well as GNU/Linux. Avoid GNU-only sed extensions (`\?`, `\+`, `\xNN`).

# Strip a UTF-8 BOM and CRLF so the first key still matches.
_env_clean_file() {
  local file="$1" bom
  bom="$(head -c 3 "$file" 2>/dev/null | od -An -tx1 | tr -d ' \n')"
  if [ "$bom" = "efbbbf" ]; then
    tail -c +4 "$file" | tr -d '\r'
  else
    tr -d '\r' < "$file"
  fi
}

# Value of KEY in the exported shell environment ('' when unset or empty).
# printenv matches what docker compose inherits; `${!key-}` is not reliable
# on bash 3.2.
_env_shell_value() {
  printenv "$1" 2>/dev/null || true
}

# Read KEY from an env file, tolerating CRLF, BOM, optional `export`,
# spaces around `=` and surrounding quotes. Last assignment wins.
# Returns 1 when the key is absent or its value is empty.
read_env_file_value() {
  local file="$1" key="$2" value
  [ -f "$file" ] || return 1

  value="$(_env_clean_file "$file" | awk -v key="$key" '
    BEGIN { found = 0; sq = sprintf("%c", 39); dq = sprintf("%c", 34) }
    {
      line = $0
      sub(/^[ \t]+/, "", line)
      sub(/^export[ \t]+/, "", line)
      if (substr(line, 1, length(key)) == key) {
        rest = substr(line, length(key) + 1)
        if (rest ~ /^[ \t]*=/) {
          sub(/^[ \t]*=/, "", rest)
          sub(/^[ \t]+/, "", rest)
          first = substr(rest, 1, 1)
          last = substr(rest, length(rest), 1)
          if (length(rest) >= 2 && ((first == dq && last == dq) || (first == sq && last == sq))) {
            rest = substr(rest, 2, length(rest) - 2)
          }
          sub(/[ \t]+$/, "", rest)
          value = rest
          found = 1
        }
      }
    }
    END { if (found) printf "%s", value }
  ')"

  [ -n "$value" ] || return 1
  printf '%s' "$value"
}

# Where KEY came from: "environment" or ".env". Prints the source only.
env_value_source() {
  local file="$1" key="$2"
  if [ -n "$(_env_shell_value "$key")" ]; then
    printf 'environment'
  elif read_env_file_value "$file" "$key" >/dev/null 2>&1; then
    printf '.env'
  else
    printf 'missing'
  fi
}

# Resolve KEY the way compose does: shell environment first, then .env.
resolve_env_value() {
  local file="$1" key="$2" current
  current="$(_env_shell_value "$key")"
  if [ -n "$current" ]; then
    printf '%s' "$current"
    return 0
  fi
  read_env_file_value "$file" "$key"
}

# Explain why a password cannot be stored, without revealing it.
# Returns 1 when the password is usable.
describe_password_problem() {
  local value="$1"
  case "$value" in
    "") printf 'is empty or missing from both the environment and .env' ;;
    *[[:space:]]*) printf 'contains whitespace; remove the spaces or wrap the value in quotes' ;;
    *"'"*) printf "contains a single quote, which this script cannot escape; regenerate it with: bash scripts/setup-env.sh --force" ;;
    *) return 1 ;;
  esac
}

# Percent-decode a value taken from a connection URL.
urldecode() {
  local rest="$1" out="" hex oct c
  while [ -n "$rest" ]; do
    case "$rest" in
      %[0-9A-Fa-f][0-9A-Fa-f]*)
        hex="${rest:1:2}"
        oct="$(printf '%03o' "$((16#$hex))")"
        printf -v c "\\$oct"
        out="$out$c"
        rest="${rest:3}"
        ;;
      *)
        out="$out${rest:0:1}"
        rest="${rest:1}"
        ;;
    esac
  done
  printf '%s' "$out"
}

# Extract the password component of a postgresql:// URL. Returns 1 if absent.
url_password() {
  local url="$1" match
  match="$(printf '%s' "$url" | awk '
    BEGIN { found = 0 }
    {
      if (match($0, /^[A-Za-z][A-Za-z0-9+.-]*:\/\//)) {
        rest = substr($0, RLENGTH + 1)
        slash = index(rest, "/")
        auth = slash ? substr(rest, 1, slash - 1) : rest
        at = 0
        for (i = 1; i <= length(auth); i++) {
          if (substr(auth, i, 1) == "@") at = i
        }
        if (at > 0) {
          userinfo = substr(auth, 1, at - 1)
          colon = index(userinfo, ":")
          if (colon > 0) {
            value = substr(userinfo, colon + 1)
            found = 1
          }
        }
      }
    }
    END { if (found) printf "%s", value }
  ')"
  [ -n "$match" ] || return 1
  printf '%s' "$match"
}

# Redacted report: names, sources and shape only, never the secret itself.
# $1 = env file, remaining args = keys to report.
report_env_shape() {
  local file="$1" key value source shape
  shift
  printf 'Env file: %s\n' "$file"
  [ -f "$file" ] && printf 'Env file permissions: %s\n' "$(ls -l "$file" | awk '{print $1}')"
  for key in "$@"; do
    source="$(env_value_source "$file" "$key")"
    value="$(resolve_env_value "$file" "$key" || true)"
    printf '%s: source=%s length=%s\n' "$key" "$source" "${#value}"
    [ -n "$value" ] || continue
    shape=""
    case "$value" in *[[:space:]]*) shape="$shape whitespace" ;; esac
    case "$value" in *[!A-Za-z0-9._~%:@/+-]*) shape="$shape symbols" ;; esac
    [ -n "$shape" ] || shape=" plain"
    printf '  shape:%s\n' "$shape"
  done
}
