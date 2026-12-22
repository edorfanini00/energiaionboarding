#!/usr/bin/env bash
# Cloud environment setup for edorfanini00/energiaionboarding (Linux only).
# Install only: no secrets, no migrations, no deploys, no tests. Safe to run again.
# Run it from the checkout: bash scripts/cloud-setup.sh
# .github/workflows/cloud-setup.yml runs it on a hosted Linux runner whenever it changes. Hosted
# runners ship with tools preinstalled, so a green run does not qualify any vendor's cloud VM.
# Tools go on PATH through the top of ~/.bashrc. A shell that does not read that file must start
# with `. ~/.bashrc`; whether a vendor's agent shell reads it is not proven.
#
# Versions: node 22. package.json only says >=20; Vite 7 needs 20.19+ or 22.12+.
# Network: nodejs.org, npm.
# The repo has a package-lock.json and a pnpm-lock.yaml; this uses npm.
# main has no tests, and `npm run lint` fails on main (53 errors on 2026-12-22).
# Checks to run in the session:
#   npm run build
set -euo pipefail

REPO_NAME="energiaionboarding"
MARKER_FILE="package.json"
MARKER="/etc/$REPO_NAME-linux.marker"
log() { printf '[setup] %s\n' "$*"; }
die() { printf '[setup] ERROR: %s\n' "$*" >&2; exit 1; }
GAPS=()
gap() { GAPS+=("$*"); printf '[setup] GAP: %s\n' "$*" >&2; }
TOOLS=() # "found: ..." was already on the machine, "installed: ..." was added by this script
found() { TOOLS+=("found: $*"); log "found: $*"; }
installed() { TOOLS+=("installed: $*"); log "installed: $*"; }

[ "$(uname -s)" = Linux ] || die "this script is for a Linux cloud environment only"
if [ "$(id -u)" -eq 0 ]; then SUDO=""; else SUDO="sudo"; fi
START_PATH="$PATH"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

is_repo() {
  [ -e "$1/$MARKER_FILE" ] || return 1
  [ "$(basename "$(cd "$1" && pwd)")" = "$REPO_NAME" ] && return 0
  case "$(git -C "$1" config --get remote.origin.url 2>/dev/null || true)" in
    */"$REPO_NAME"|*/"$REPO_NAME".git) return 0 ;;
  esac
  return 1
}
find_repo() {
  local d
  for d in "${REPO_DIR:-}" "$(dirname "${BASH_SOURCE[0]:-$0}")/.." "$PWD" "$PWD/$REPO_NAME" "$HOME/$REPO_NAME" "/home/user/$REPO_NAME" "/workspace/$REPO_NAME" "/workspace"; do
    if [ -n "$d" ] && [ -d "$d" ] && is_repo "$d"; then (cd "$d" && pwd); return 0; fi
  done
  return 1
}
persist() { # $1 = name, $2 = its line in ~/.bashrc, replacing the one an earlier run left; empty only removes
  local tag="# cloud-setup:$1" # at the top: Ubuntu's file returns early in non-interactive shells
  touch "$HOME/.bashrc"
  {
    [ -z "$2" ] || printf '%s %s\n' "$2" "$tag"
    # the second test drops the untagged lines of the first version of this script
    awk -v tag="$tag" -v old="export PATH=\"/opt/$1-" \
      'substr($0, length($0) - length(tag) + 1) != tag && index($0, old) != 1' "$HOME/.bashrc"
  } > "$TMP_DIR/bashrc"
  cat "$TMP_DIR/bashrc" > "$HOME/.bashrc"
}
add_path() { # $1 = tool, $2 = its directory; the standard ones are on every PATH already
  case "$2" in
    /usr/local/sbin|/usr/local/bin|/usr/sbin|/usr/bin|/sbin|/bin) persist "$1" '' ;;
    *) persist "$1" "export PATH=$(printf %q "$2"):\$PATH"; export PATH="$2:$PATH"; hash -r ;;
  esac
}
note_plain() { # record when the PATH this script started with, without ~/.bashrc, misses the tool
  local plain
  plain="$(PATH="$START_PATH"; command -v "$1" || true)"
  [ -n "$plain" ] && [ "$(readlink -f "$plain")" = "$(readlink -f "$(command -v "$1")")" ] && return 0
  TOOLS+=("note: without ~/.bashrc a shell finds ${plain:-no $1}, not $(command -v "$1")")
  log "${TOOLS[${#TOOLS[@]}-1]}"
}
own_dir() { $SUDO mkdir -p "$1"; $SUDO chown "$(id -u):$(id -g)" "$1"; }
ensure_node() { # $1 = major ("22") or exact ("22.23.2")
  local want="$1" have arch dir file
  have="$(node -p 'process.versions.node' 2>/dev/null || true)"
  [ -z "$have" ] || found "node $have (want $want)"
  case "$have" in "$want"|"$want".*) add_path node "$(dirname "$(command -v node)")"; return 0 ;; esac
  case "$(uname -m)" in x86_64) arch=x64 ;; aarch64|arm64) arch=arm64 ;; *) die "unsupported CPU $(uname -m)" ;; esac
  case "$want" in *.*) dir="v$want" ;; *) dir="latest-v$want.x" ;; esac
  curl -fsSL --retry 3 -o "$TMP_DIR/SHASUMS256.txt" "https://nodejs.org/dist/$dir/SHASUMS256.txt"
  file="$(awk -v s="-linux-$arch.tar.gz" 'substr($2, length($2) - length(s) + 1) == s { print $2; exit }' "$TMP_DIR/SHASUMS256.txt")"
  [ -n "$file" ] || die "no Node $want build for linux-$arch"
  curl -fsSL --retry 3 -o "$TMP_DIR/$file" "https://nodejs.org/dist/$dir/$file"
  (cd "$TMP_DIR" && grep -F "  $file" SHASUMS256.txt | sha256sum -c -)
  own_dir "/opt/node-$want"
  tar -xzf "$TMP_DIR/$file" -C "/opt/node-$want" --strip-components=1
  add_path node "/opt/node-$want/bin"
  installed "node $(node -p 'process.versions.node') in /opt/node-$want"
  note_plain node
}

REPO_DIR="$(find_repo)" || die "checkout of $REPO_NAME not found; set REPO_DIR"
cd "$REPO_DIR"
log "repo: $REPO_DIR"

ensure_node 22

# dependencies, as the repo installs them
npm ci --no-audit --no-fund

# marker: which setup ran, what it found or installed, and what it could not provide
{
  echo "$REPO_NAME-linux/v1"
  echo "duration_seconds: $SECONDS"
  for t in ${TOOLS[@]+"${TOOLS[@]}"}; do echo "$t"; done
  for g in ${GAPS[@]+"${GAPS[@]}"}; do echo "gap: $g"; done
} | $SUDO tee "$MARKER" >/dev/null
log "done in ${SECONDS}s, ${#GAPS[@]} gap(s); details in $MARKER"
