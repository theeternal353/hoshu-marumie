#!/usr/bin/env bash
set -euo pipefail
repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--require=$repo_root/admin/scripts/hoshu/register-server-only.cjs"
export NODE_ENV="${NODE_ENV:-production}"
pnpm --filter admin exec dotenv -e ../.env.dev -- tsx scripts/hoshu/import-hoshu.ts "$@"
