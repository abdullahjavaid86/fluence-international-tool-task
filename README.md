# LendLoop

**Borrow what you need. Lend what you don't.**

A neighborhood tool-lending board. Neighbors list tools, request to borrow them for a date range, approve or decline requests, mark loans returned, and review each other. n8n handles notifications, overdue reminders and failure reporting.

Stack: Next.js 16 (App Router) · Clerk · Convex (self-hosted) · n8n · Mailpit · TypeScript · Docker Compose.

---

## Quick start

**Prerequisites:** Docker, Node 24 LTS and pnpm 11 (only for the helper scripts), and a free [Clerk](https://dashboard.clerk.com) account.

### 1. Set up Clerk (about 3 minutes)

1. Create an application in the Clerk dashboard.
2. **User & authentication → Email, phone, username**: turn on **Email address** and **Password**.
3. **Integrations → Convex**: activate it. Copy the **Frontend API URL** it shows (looks like `https://xxx.clerk.accounts.dev`).
4. **API keys**: copy the publishable key and the secret key.

### 2. Configure and start

```bash
cp .env.example .env
# fill in NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY, CLERK_JWT_ISSUER_DOMAIN
pnpm install
./scripts/setup.sh
```

`setup.sh` generates the HMAC secret and n8n encryption key, starts the Convex backend, generates its admin key, pushes the Convex functions, starts everything else and imports + publishes the n8n workflows.

| Service                                                                   | URL                   |
| ------------------------------------------------------------------------- | --------------------- |
| LendLoop app                                                              | http://localhost:3000 |
| Convex dashboard (log in with `CONVEX_SELF_HOSTED_ADMIN_KEY` from `.env`) | http://localhost:6791 |
| n8n (create the owner account on first visit)                             | http://localhost:5678 |
| Mailpit inbox (all outgoing email lands here)                             | http://localhost:8025 |

### 3. Create an admin

```bash
pnpm create-admin admin@example.com 'a-strong-password'                     # create, or promote an existing user
pnpm create-admin admin@example.com 'a-new-password' --update-password       # also reset the password
```

If the email already exists, the user is promoted and the password is left alone unless `--update-password` is passed.

---

## How to test it

**Automated:** `pnpm check` runs oxlint, oxfmt, `tsc` and 85 Vitest tests (Convex functions run in-memory with `convex-test`): RBAC, booking rules, overlap checks, reviews, HMAC signing/verification, signed HTTP endpoints, idempotent write-backs.

**By hand (two browsers or one normal + one private window):**

1. Sign up as **Lia**, open _My listings_ → _List a tool_.
2. Sign up as **Bo**, open _Browse tools_, filter by category, click _Request to borrow_ on Lia's tool and fill in the dates, your address and an optional note in the modal.
3. Lia gets a bell notification and an email in Mailpit. Click the notification (or open _Incoming requests_) and approve it, optionally adding a note for Bo. Both sides see the address and both notes on the loan card.
4. Bo gets an "approved" notification + email. Lia clicks _Mark as returned_.
5. Bo reviews lender, tool and platform in one form; Lia rates Bo. Ratings appear on tool tags, including on the public page.
6. Sign in as the admin and open **Admin** (`/admin`): a separate dashboard with its own sidebar and searchable, paginated tables for loans, listings, members, automation failures and platform feedback. Remove a listing, mark Lia as Trusted Lender. A normal user who opens `/admin` is sent back with a notice.
7. Every list has search; app lists load more on demand and admin tables page with Previous/Next. The whole app works down to phone width (mobile menu, scrollable chips and tables, full-width dialogs).

**Overdue reminders:** in n8n open _LendLoop - Overdue reminders_ and click _Execute workflow_ (the "Run now" trigger), or from the CLI:

```bash
docker compose exec -e N8N_RUNNERS_BROKER_PORT=5690 n8n n8n execute --id=lendloopOverdue1
```

To create an overdue loan quickly, append one with past dates:
`pnpm exec convex import --append --table loans overdue.jsonl` (one JSON line with `toolId`, `borrowerId`, `lenderId`, `startDate`, `endDate`, `"status":"approved"`). The loan card then shows "Reminder sent just now". Running it again the same day sends nothing new.

**Failure path:** `docker compose stop mailpit`, then create a request. The email node retries, fails, the error workflow reports it, and the admin _Automation failures_ tab shows it. `docker compose start mailpit` to recover.

**Email off:** set `SMTP_ENABLED=false` in `.env` and `docker compose up -d n8n`. In-app notifications keep working; n8n logs that email was skipped.

---

## Environment variables

| Variable                                                                           | Used by             | Notes                                                |
| ---------------------------------------------------------------------------------- | ------------------- | ---------------------------------------------------- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`                                                | app                 | Clerk publishable key                                |
| `CLERK_SECRET_KEY`                                                                 | app, `create-admin` | Clerk secret key                                     |
| `CLERK_JWT_ISSUER_DOMAIN`                                                          | Convex              | Clerk Frontend API URL (from the Convex integration) |
| `NEXT_PUBLIC_CONVEX_URL`                                                           | app (browser)       | `http://127.0.0.1:3210`                              |
| `CONVEX_SELF_HOSTED_URL` / `CONVEX_SELF_HOSTED_ADMIN_KEY`                          | Convex CLI          | admin key generated by `setup.sh`                    |
| `LENDLOOP_HMAC_SECRET`                                                             | Convex, n8n         | shared signing secret, generated by `setup.sh`       |
| `N8N_WEBHOOK_URL`                                                                  | Convex              | `http://n8n:5678/webhook/lendloop-loan-event`        |
| `N8N_ENCRYPTION_KEY`                                                               | n8n                 | encrypts n8n credentials at rest, generated          |
| `SMTP_ENABLED`                                                                     | n8n                 | `false` = in-app only                                |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | n8n                 | defaults point at Mailpit                            |
| `APP_URL`                                                                          | Convex, n8n         | links in emails                                      |
| `GENERIC_TIMEZONE`                                                                 | n8n                 | schedule time zone                                   |

`.env` is git-ignored. Convex reads its variables via `convex env set` (done by `scripts/convex-deploy.sh` on every `docker compose up`).

---

## Architecture

```mermaid
flowchart LR
  B[Browser<br/>Next.js + Clerk] -- Clerk JWT --> C[(Convex<br/>queries / mutations)]
  C -- scheduled action<br/>HMAC-signed POST --> W1[n8n: Loan event<br/>notification]
  W1 -- signed POST /n8n/notifications --> H[Convex HTTP actions]
  W1 --> S[n8n: Send email<br/>sub-workflow] --> M[SMTP / Mailpit]
  W2[n8n: Overdue reminders<br/>daily 09:00] -- signed GET /n8n/overdue-loans --> H
  W2 --> S
  W2 -- signed POST /n8n/reminders --> H
  E[n8n: Error handler] -- signed POST /n8n/automation-errors --> H
  H --> C
```

**Request flow.** A loan mutation (request, approve, decline, cancel, return, listing removed) calls `emitLoanEvent`, which schedules the internal action `webhooks.deliver`. It signs and POSTs a minimal payload to n8n, retrying after 5s, 30s and 2min; after the last failure it records `webhook_failed`. n8n verifies the signature, writes the in-app notification back to Convex, then calls the _Send email_ sub-workflow.

**Code layout**

```
constants/      every literal: copy, statuses, limits, routes, headers, retry delays
convex/
  *.ts          thin public/internal functions (args validation only)
  services/     business rules + RBAC (requireUser / requireAdmin / ownership checks)
  repositories/ database access only
  lib/          auth guards, HMAC, dates, text cleaning, validators
  http.ts       signed endpoints for n8n
  webhooks.ts   outbound signed webhook with retries
src/
  app/(app)     public + signed-in pages with the site header; (protected) gates sign-in on the server
  app/(admin)   admin dashboard: own layout (sidebar), server sign-in gate + admin role redirect
  components/   atoms → molecules → organisms → templates (atomic design)
  hooks/ lib/   useAuthedQuery, useAction, time and error helpers
n8n/workflows/  exported workflow JSON (no secrets)
scripts/        setup, Convex deploy, n8n import, create-admin
```

### Roles and access control

All checks live in Convex services, never only in the UI:

- Every public function resolves the caller from the Clerk JWT (`ctx.auth`) to a `users` row. Roles are stored in Convex, not in client-editable claims; sign-in never changes a role.
- **user:** create/edit/delete only own listings; approve/decline/return only loans on own tools; cancel/review only own borrowing.
- **admin:** remove any listing, view all loans and members, toggle Trusted Lender, see automation failures and platform feedback.
- Admins are created only by `pnpm create-admin`, which calls an _internal_ Convex mutation with the deployment admin key.

### Booking rules

A tool can have many future bookings. Approval fails if the dates overlap another approved loan. Dates must be real calendar days, start today or later, and span at most 30 days. Borrowers can cancel only pending requests; once approved, only the lender can close the loan. Requests whose dates already passed can't be approved, and a loan can only be marked returned once it has started. A tool is "On loan" while an approved, started loan is not returned. Removing a listing is blocked while it is lent out. Otherwise its pending requests are cancelled; if it also has future approved bookings, the confirm dialog lists their dates and the server only cancels them when the request carries `cancelApprovedBookings: true`. Every destructive action (remove, decline, cancel request) asks for confirmation first. Overdue = approved, not returned, end date before today.

---

### Search and pagination

Every list query takes `{ search?, paginationOpts }` and returns a Convex page (cursor-based, so it scales). Tools search by name (Convex full-text index, combinable with the category or owner filter); loans by tool and people names; members by name or email; failures and feedback by text. Loans and users keep a denormalized `searchText` field for this; `migrations:backfillSearchText` fills it for older rows and runs on every deploy (idempotent).

## Security and data-minimization decisions

- **HMAC both directions.** HMAC-SHA256 over `` `${timestamp}.${rawBody}` `` in `x-lendloop-signature` + `x-lendloop-timestamp`. Receivers recompute it, compare in constant time and reject timestamps more than 5 minutes off (replay protection). n8n verifies against the raw request bytes, not re-serialized JSON.
- **Secrets only in env / n8n credentials.** The SMTP credential is generated inside the n8n container from its env at import time and stored encrypted by n8n (`N8N_ENCRYPTION_KEY`). Workflow JSON references credentials by id only. `.env` is git-ignored; `setup.sh` generates random secrets.
- **Trade-off:** n8n Code nodes read `LENDLOOP_HMAC_SECRET` via `$env` (`N8N_BLOCK_ENV_ACCESS_IN_NODE=false`), because n8n credentials can't feed a Code node. Anyone who can edit workflows can read env vars; in production I'd restrict n8n editor access or move signing into a custom credential/node.
- **Minimal payloads.** The webhook carries only what one notification needs: event, loan id, recipient email + first name, the other person's first name (so emails say "Bo wants to borrow…"), tool name (plain and pre-sanitized HTML), dates, status. First names never fall back to an email address. No user ids of the other party, no notes, no roles. The overdue endpoint returns the same minimal shape.
- **n8n can't choose what's written.** Write-backs send only `{loanId, event}` or `{loanId, date, emailed}`. Convex derives the recipient, the notification text and the idempotency key itself, so a leaked secret still can't write arbitrary text to arbitrary users.
- **Booking details** (borrower address, borrower note, lender note) are visible only to the loan's two parties and admins, and are never sent to n8n or put in emails.
- **Public page** shows tool name, category and average ratings only. No owner names or review notes. Platform feedback notes are admin-only. Admin member lists don't expose Clerk ids.
- **Input validation** at every boundary: Convex validators (categories and conditions are literal unions), text length limits, star range, real calendar dates (Feb 30 is rejected); zod on HTTP bodies, malformed ids get a 404 instead of a 500. Tool names render as HTML in the app, limited to bare `<b>`, `<strong>`, `<i>`, `<em>` and `<u>`: everything is escaped first, then only those exact tags are restored, so no attributes, scripts or other tags survive (`convex/lib/richText.ts`). Plain-text outputs (in-app notifications, n8n payloads, email subjects) strip those tags; emails render the same limited HTML (Convex sends a pre-sanitized `toolNameHtml`) and escape every other user value.

## Reliability

- **Retries:** Convex → n8n webhook (3 retries with backoff). Every n8n HTTP and email node uses `retryOnFail` (3 tries, 5s apart).
- **Idempotency:** notifications are unique per `eventKey` (`loanId:event`); reminders per `loanId:reminder:YYYY-MM-DD`; workflow errors per execution id. The overdue endpoint also skips loans already reminded today, so re-running the workflow never emails twice.
- **No silent failures:** every workflow has _LendLoop - Error handler_ as its error workflow, which reports to Convex (`workflow_failed`). Exhausted webhook retries are recorded as `webhook_failed`. Both appear in the admin _Automation failures_ tab and as red entries on the loan card.
- **Email at most once:** the notification write-back answers `created: true|false`; n8n only emails when it is new, so replays inside the 5-minute window and Convex retries never send a second email. One SMTP outage shows up as one failure row.
- **Partial failures:** if some reminder emails fail, every loan still gets its in-app reminder written back (`emailed: false`), then the run fails on purpose so the error workflow records it. A re-run the same day won't email loans that were already reminded.
- **Activity on loans (bonus):** each loan card shows its latest automation events, for example "Notification sent 2 hours ago" and "Reminder sent 2 days ago".

## Troubleshooting

- **Hydration warning or a page that shows old code in Docker dev:** Turbopack inside the container can miss file moves on the mounted folder. Run `docker compose restart app`.
- **Convex dashboard asks for a key:** paste `CONVEX_SELF_HOSTED_ADMIN_KEY` from `.env`.

## What I'd change for production

- Use Convex Cloud (or self-hosted on Postgres with backups) and n8n in queue mode with Postgres + Redis and external task runners, not SQLite and internal runners.
- Real SMTP or a transactional email API with SPF/DKIM, bounce handling and unsubscribe links. Rate-limit reminders per user.
- Rotate the HMAC secret with key ids (accept old + new during rotation). Keep secrets in a secret manager, not `.env`. Restrict n8n editor access (SSO), lock down `$env` access, and put n8n's webhook behind TLS on a private network.
- Add a dead-letter view with "retry" for failed deliveries, plus alerts (Slack/PagerDuty) from the error workflow.
- Use Clerk webhooks to sync user profile changes and deletions; add soft-delete and data-export for users.
- Use date pickers with explicit time zones. Today dates are UTC calendar days.
- Paginate lists and store rating aggregates instead of computing them per request. Add E2E tests (Playwright) and CI (lint, types, tests, `next build`).
- Auto-grant Trusted Lender from rating history (see `docs/future-ideas.md`).
