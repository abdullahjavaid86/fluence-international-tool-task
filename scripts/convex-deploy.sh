#!/usr/bin/env bash
# Syncs backend env vars and pushes Convex functions to the self-hosted backend.
set -euo pipefail
for name in CLERK_JWT_ISSUER_DOMAIN CLERK_SECRET_KEY LENDLOOP_HMAC_SECRET N8N_WEBHOOK_URL APP_URL; do
  pnpm exec convex env set "$name" "${!name}"
done
pnpm exec convex deploy --yes
pnpm exec convex run migrations:backfillSearchText
