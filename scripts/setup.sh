#!/usr/bin/env bash
set -eo pipefail

# I use mise, so this script falls back to it, but nvm and corepack are still the
# primary paths and nothing here needs mise installed. mise.toml pins node, pnpm
# and tilt together. Nothing depends on it, so it's easy to pull back out.

# ─────────────────────────────────────────────
# Colors
# ─────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
RESET='\033[0m'

ok()   { echo -e "${GREEN}✔${RESET}  $*"; }
info() { echo -e "${CYAN}→${RESET}  $*"; }
warn() { echo -e "${YELLOW}⚠${RESET}  $*"; }
fail() { echo -e "${RED}✘${RESET}  $*" >&2; }
header() { echo -e "\n${BOLD}$*${RESET}"; }

# mise's tools only reach PATH when the shell activates mise, and running this
# with bash doesn't.
mise_use() {
  mise install "$1"
  local bin
  bin="$(mise bin-paths "$1")"
  if [ -z "$bin" ]; then
    warn "mise installed $1 but reported no bin path, leaving PATH alone"
    return 0
  fi
  export PATH="$bin:$PATH"
}

# MikroORM 7 needs 22.17.0 or newer and dies during migrations below it. .nvmrc
# and mise.toml pin 24, this is just the floor.
MIN_NODE="22.17.0"
node_ok() {
  local v
  v="$(node --version 2>/dev/null)" || return 1
  [ "$(printf '%s\n%s\n' "$MIN_NODE" "${v#v}" | sort -V | head -1)" = "$MIN_NODE" ]
}

# ─────────────────────────────────────────────
# Header
# ─────────────────────────────────────────────
echo -e "${BOLD}"
echo "╔══════════════════════════════════════════╗"
echo "║      Chorus Interview — Setup Script     ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${RESET}"

ERRORS=0

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$REPO_ROOT"

# ─────────────────────────────────────────────
# 1. nvm + Node
# ─────────────────────────────────────────────
header "1. Node.js"

# nvm is the default path. mise is also supported: it reads mise.toml (same pin
# as .nvmrc) and fills in when Node is missing and nvm is not installed.
if node_ok; then
  ok "Node $(node --version)"
else
  if command -v node &>/dev/null; then
    warn "Node $(node --version) is below the ${MIN_NODE} floor and needs upgrading..."
  fi

  if [ -f "$HOME/.nvm/nvm.sh" ]; then
    # shellcheck source=/dev/null
    source "$HOME/.nvm/nvm.sh"
  elif command -v brew &>/dev/null && [ -f "$(brew --prefix nvm)/nvm.sh" ]; then
    # shellcheck source=/dev/null
    source "$(brew --prefix nvm)/nvm.sh"
  fi

  if command -v nvm &>/dev/null; then
    info "nvm found, installing/switching to the pinned Node (.nvmrc)..."
    nvm install
    nvm use
    ok "Node $(node --version)"
  elif command -v mise &>/dev/null; then
    info "mise found, installing pinned Node..."
    mise_use node
    ok "Node $(node --version)"
  else
    fail "Node >= ${MIN_NODE} is required, and neither nvm nor mise was found. Install one of them:"
    fail "  nvm:   https://github.com/nvm-sh/nvm#installing-and-updating"
    fail "  mise:  https://mise.jdx.dev/getting-started.html"
    fail "Then re-run this script."
    ERRORS=$((ERRORS + 1))
  fi
fi

# ─────────────────────────────────────────────
# 2. pnpm
# ─────────────────────────────────────────────
header "2. pnpm"

# packageManager is what corepack reads, so the version lives there rather than
# here. The literal below is the fallback for when that parse comes back wrong.
REQUIRED_PNPM="10.33.2"
PINNED_PNPM="$(sed -n 's/.*"packageManager"[[:space:]]*:[[:space:]]*"pnpm@\([^"+]*\).*/\1/p' "$REPO_ROOT/package.json" | head -1)"
case "$PINNED_PNPM" in
  [0-9]*.[0-9]*.[0-9]*) REQUIRED_PNPM="$PINNED_PNPM" ;;
  *) warn "Could not read a pnpm version from packageManager, falling back to ${REQUIRED_PNPM}" ;;
esac

if [ "$(pnpm --version 2>/dev/null || echo 0)" != "$REQUIRED_PNPM" ] && command -v mise &>/dev/null; then
  info "mise found, installing pinned pnpm..."
  mise_use pnpm
fi

if ! command -v pnpm &>/dev/null; then
  info "pnpm not found — installing via corepack..."
  corepack enable
  corepack prepare "pnpm@${REQUIRED_PNPM}" --activate
fi

CURRENT_PNPM=$(pnpm --version 2>/dev/null || echo "0")
if [ "$CURRENT_PNPM" != "$REQUIRED_PNPM" ]; then
  info "Activating pnpm ${REQUIRED_PNPM} via corepack..."
  corepack enable
  corepack prepare "pnpm@${REQUIRED_PNPM}" --activate
fi

ok "pnpm $(pnpm --version)"

# ─────────────────────────────────────────────
# 3. Docker Desktop + Kubernetes
# ─────────────────────────────────────────────
header "3. Docker Desktop + Kubernetes"

if ! command -v docker &>/dev/null; then
  fail "Docker not found. Install Docker Desktop: https://www.docker.com/products/docker-desktop/"
  ERRORS=$((ERRORS + 1))
else
  if ! docker info &>/dev/null; then
    fail "Docker daemon is not running. Please start Docker Desktop."
    ERRORS=$((ERRORS + 1))
  else
    ok "Docker $(docker --version | awk '{print $3}' | tr -d ',')"

    if ! kubectl config get-contexts docker-desktop &>/dev/null 2>&1; then
      warn "Kubernetes context 'docker-desktop' not found."
      warn "Enable Kubernetes in Docker Desktop: Settings → Kubernetes → Enable Kubernetes"
      ERRORS=$((ERRORS + 1))
    else
      if ! kubectl cluster-info --context docker-desktop &>/dev/null 2>&1; then
        fail "Kubernetes is not reachable. Make sure it is running in Docker Desktop."
        ERRORS=$((ERRORS + 1))
      else
        ok "Kubernetes (docker-desktop) is running"
      fi
    fi
  fi
fi

# ─────────────────────────────────────────────
# 4. Tilt
# ─────────────────────────────────────────────
header "4. Tilt"

if ! command -v tilt &>/dev/null && command -v mise &>/dev/null; then
  info "mise found, installing pinned Tilt..."
  mise_use tilt
fi

if ! command -v tilt &>/dev/null; then
  fail "Tilt not found. Install it: https://docs.tilt.dev/install.html"
  fail "  macOS:  brew install tilt"
  fail "  Linux:  curl -fsSL https://raw.githubusercontent.com/tilt-dev/tilt/master/scripts/install.sh | bash"
  ERRORS=$((ERRORS + 1))
else
  ok "Tilt $(tilt version 2>/dev/null | head -1)"
fi

# ─────────────────────────────────────────────
# Bail if prerequisites are missing
# ─────────────────────────────────────────────
if [ "$ERRORS" -gt 0 ]; then
  echo ""
  fail "${ERRORS} prerequisite(s) missing. Fix the issues above and re-run:"
  echo -e "    ${CYAN}bash scripts/setup.sh${RESET}"
  exit 1
fi

# ─────────────────────────────────────────────
# 5. Install dependencies
# ─────────────────────────────────────────────
header "5. Installing dependencies"

info "Running pnpm install..."
pnpm install
ok "Dependencies installed"

info "Installing Playwright browsers..."
pnpm exec playwright install
ok "Playwright browsers installed"

# ─────────────────────────────────────────────
# Done
# ─────────────────────────────────────────────
echo ""
echo -e "${BOLD}${GREEN}✔ All set!${RESET}"
echo ""
echo -e "Start the dev environment:"
echo -e "    ${CYAN}tilt up${RESET}"
echo ""
echo -e "Services:"
echo -e "    Frontend  →  ${CYAN}http://localhost:4200${RESET}"
echo -e "    Backend   →  ${CYAN}http://localhost:3000/api${RESET}"
echo -e "    Postgres  →  ${CYAN}localhost:5432${RESET}  (admin/admin, db: pokemon)"
echo ""
echo -e "Stop everything:"
echo -e "    ${CYAN}tilt down${RESET}"
echo ""
