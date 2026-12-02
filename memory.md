# LendLoop — project memory

Read this first. It is the whole picture in one page; details live in the README, the spec (`docs/superpowers/specs/2026-12-02-lendloop-design.md`) and the project skills (`.claude/skills/`).

## What it is

Take-home assignment for Fluence (step 1): a neighborhood tool-lending board. Neighbors list tools, request to borrow them for date ranges, lenders approve/decline and mark returned, both sides review each other. n8n sends notifications and daily overdue reminders and reports failures. Graders care about structure, security, UX, n8n reliability and docs.

## Stack and runtime

- Next.js 16 App Router (`src/`), React 19, Tailwind 4, TypeScript 7 (strict, exactOptionalPropertyTypes).
- Clerk 7 (Core 3) for auth. Use `<Show when="signed-in">`; `SignedIn`/`SignedOut` throw in Core 3.
- Convex 1.51, **self-hosted** in Docker (`convex-backend`, `convex-dashboard`). Only database. No MongoDB/Express (user decision).
- n8n 2.50 in Docker; Mailpit as local SMTP (`localhost:8025`).
- Node 24 LTS (user choice), pnpm 11 with exact pins and `minimumReleaseAge`.
- Quality gates: oxlint (`--deny-warnings`), oxfmt, `next typegen && tsc --noEmit`, Vitest + convex-test. `pnpm check` runs all; prek pre-commit runs `pnpm check`.

## Layout

- `constants/` — every literal (copy, statuses, limits, routes, headers, retries). Shared by Convex and the app.
- `convex/<domain>.ts` thin functions → `convex/services/` (rules + RBAC) → `convex/repositories/` (db only). `lib/` holds auth guards, HMAC, dates, validators. Tests are colocated (`*.test.ts`); `test.helpers.ts` has `setup()` and `asUser()`. Files with two dots are skipped by the Convex bundler, which is why test files never deploy.
- `src/components/{atoms,molecules,organisms,templates}` — atomic design. Pages in `src/app/*` compose organisms. `useAuthedQuery` skips auth-only queries until the Convex user row exists; `useAction` wraps mutations with error and pending state.
- `n8n/workflows/*.json` — 4 workflows: loan event notification (webhook), overdue reminders (daily 09:00 + manual), send email (sub-workflow holding the single email template), error handler.
- `scripts/` — `setup.sh` (bootstrap), `convex-deploy.sh` (env sync + deploy, run by the compose one-shot service), `n8n-import.sh` (SMTP credential + workflows + publish), `create-admin.ts`.

## Key behaviors

- Roles live in Convex `users.role`; new users are `user`; admins come only from `pnpm create-admin <email> <password> [--update-password]`.
- Users sync via the `users.syncMe` action, which loads name and primary email from Clerk's Backend API (`CLERK_SECRET_KEY` in Convex env); the Clerk Convex token has no name/email claims.
- Booking requests carry a required address and optional borrower note (request modal); approval takes an optional lender note (approve modal). These are shown on loan cards only, never sent to n8n.
- Routes: `src/app/(app)` (header; `(protected)` server-gates sign-in via `RequireSignIn`) and `src/app/(admin)/admin/*` (own `AdminShell` sidebar, one route per table). `proxy.ts` only runs `clerkMiddleware()`.
- Every list is paginated + searchable: Convex `pagedArgs` (`paginationOpts`, `search`) → repositories `page*` (search index when searching, newest-first otherwise). Loans/users carry `searchText`; `migrations:backfillSearchText` runs on deploy. App lists use `useLoadMoreList` + `PagedList`; admin tables use `usePagedTable` + `DataTable` (Prev/Next cursor stack).
- Non-admins opening `/admin` are redirected to `/tools` with a toast; Convex still enforces admin checks.
- Notifications have an `href` (lender → /incoming, borrower → /my-requests); clicking one marks it read. The panel closes on outside click/Escape (`useDismiss`).
- Booking: borrowers cancel only pending requests; many future bookings per tool; approval rejects overlap with approved loans; max 30 days; removal blocked while lent out; pending requests are cancelled; future approved bookings are cancelled only with `cancelApprovedBookings: true` (the confirm dialog lists them). Destructive actions use `ConfirmButton` (modal).
- Reviews after `returned`: borrower submits one combined row (lender, tool and platform stars + notes); lender rates borrower (separate table). One per loan per side.
- Public page: tool name, category, tool and lender average ratings, platform average. No owner identity, no notes.
- Trusted Lender: admin-toggled badge only. Auto-grant is a future idea (`docs/future-ideas.md`).

## Integration contract (Convex ↔ n8n)

- Signature: HMAC-SHA256 hex of `${timestamp}.${rawBody}`, headers `x-lendloop-signature` and `x-lendloop-timestamp`, 300s skew, shared `LENDLOOP_HMAC_SECRET`.
- Outbound: `emitLoanEvent` → scheduled `webhooks.deliver` → POST `N8N_WEBHOOK_URL`, retries 5s/30s/2min → `webhook_failed` event.
- Inbound (`convex/http.ts`, port 3211): `GET /n8n/overdue-loans`, `POST /n8n/notifications {loanId,event}`, `POST /n8n/reminders {loanId,date,emailed}`, `POST /n8n/automation-errors {workflow,executionId,message}`. Convex derives recipients, copy and idempotency keys.
- Email failures in the Send email sub-workflow go to an error branch (`emailed:false`); callers write back first, then throw so the error workflow reports it.
- Notification write-back returns `{ok, created}`; n8n emails only when `created` is true (replays and retries never re-email).
- Tool names are limited HTML: `RichText` atom renders `toSafeHtml` (escape all, restore bare b/strong/i/em/u); notifications and n8n payloads use `toPlainText`.
- Client responses pick fields explicitly; no ownerId/borrowerId/lenderId/deletedAt leaves Convex.
- Idempotency keys: `loanId:event`, `loanId:reminder:YYYY-MM-DD`, `workflow:<executionId>`. The overdue endpoint skips loans reminded today.

## Gotchas learned

- Next 16: `middleware.ts` is now `src/proxy.ts`; `cacheComponents` is off because ClerkProvider reads headers.
- `pnpm exec convex …` from the host uses `CONVEX_SELF_HOSTED_*` from `.env`; `convex run --identity '{"subject":"x"}' fn` is handy for manual testing.
- `n8n execute` inside the running container needs `-e N8N_RUNNERS_BROKER_PORT=5690` (port clash). `publish:workflow` applies after a restart.
- n8n Code nodes need `N8N_BLOCK_ENV_ACCESS_IN_NODE=false` and `NODE_FUNCTION_ALLOW_BUILTIN=crypto`; webhook `rawBody` + `this.helpers.getBinaryDataBuffer(0,'data')` gives exact bytes for HMAC.
- Commits: author `Abdullah Javaid <abdullahjavaid86@gmail.com>`, small and granular, directly on `main`, no Claude co-author line.

## Status

All features in the spec are built and tested (85 tests). n8n end-to-end verified locally (notifications, emails, reminders, idempotent reruns, error workflow). Browser UI verification needs real Clerk keys.
