#!/usr/bin/env bash
# One-shot local bootstrap: env file, secrets, Convex admin key, full stack, n8n workflows.
set -euo pipefail
cd "$(dirname "$0")/.."

[[ -f .env ]] || cp .env.example .env

set_env() {
  local tmp
  tmp="$(mktemp)"
  grep -v "^$1=" .env >"$tmp" || true
  printf '%s=%s\n' "$1" "$2" >>"$tmp"
  mv "$tmp" .env
}

get_env() { grep "^$1=" .env | cut -d= -f2- || true; }

for name in LENDLOOP_HMAC_SECRET N8N_ENCRYPTION_KEY; do
  [[ -n "$(get_env "$name")" ]] || set_env "$name" "$(openssl rand -hex 32)"
done

for name in NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY CLERK_SECRET_KEY CLERK_JWT_ISSUER_DOMAIN; do
  [[ -n "$(get_env "$name")" ]] || {
    echo "Missing $name in .env (see README)"; exit 1
  }
done

docker compose up -d --wait convex-backend

if [[ -z "$(get_env CONVEX_SELF_HOSTED_ADMIN_KEY)" ]]; then
  key="$(docker compose exec -T convex-backend ./generate_admin_key.sh | tail -n 1)"
  set_env CONVEX_SELF_HOSTED_ADMIN_KEY "$key"
fi

docker compose up -d --build --wait app convex-dashboard mailpit n8n
./scripts/n8n-import.sh

echo "LendLoop: http://localhost:3000 | Convex dashboard: http://localhost:6791 | n8n: http://localhost:5678 | Mailpit: http://localhost:8025"
