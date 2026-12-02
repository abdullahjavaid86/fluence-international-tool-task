# LendLoop — Design

## Intent

Take-home assignment for Fluence (step 1). A neighborhood tool-lending board: neighbors list tools, request to borrow for a date range, owners approve/decline, loans get marked returned. n8n handles notifications and overdue reminders. Graders evaluate code structure, security thinking, UX, n8n integration reliability, and documentation — so the repo must be easy to run, easy to read, and visibly careful about security and data minimization.

## Brief requirements (verbatim essentials)

- Public page: company name LendLoop, tagline, read-only list of available tools (name + category only, no owner details) from Convex, "Sign in to lend or borrow" button wired to Clerk.
- Signed-in only: list a tool (name, category, condition, short description); request to borrow for a date range; approve/decline requests on own tools; mark a loan as returned.
- Show all tools with availability, filterable by category; "My listings", "My requests", "Incoming requests"; nice minimal layout.
- Roles: admin (remove any listing, view all loans, mark lender as "Trusted Lender"); user (CRUD own listings, act only on own tools/borrowing). Enforced in Convex functions with best practices.
- n8n workflow 1: request created or status changes → Convex calls n8n webhook → notify relevant user using only fields it needs.
- n8n workflow 2: daily schedule → fetch overdue loans from Convex HTTP endpoint → remind each borrower → write reminder status back to Convex.
- Security: HMAC-sign payloads and verify on receiving side, both directions; secrets in env/n8n credentials, never in code or exported JSON; idempotent write-backs; retries + error workflow so failures are visible.
- Bonus: show recent automation activity per loan ("Reminder sent 2 days ago").
- Deliverables: GitHub repo, exported n8n JSON, README (local setup incl. docker-compose, env vars, architecture, security & data-minimization decisions), short note on production changes.
- Evaluated on: code structure/clarity, security thinking, UX, n8n integration design/reliability/error handling, documentation/reasoning.

## Goals

- Everything in the assignment brief (public page, authenticated views, RBAC enforced in Convex, two n8n workflows, HMAC both directions, idempotent write-backs, retries + error workflow, bonus activity on loans, README, production note).
- One `docker compose up` brings up the whole stack locally.
- A reviewer can try every feature with zero external accounts except a free Clerk app.

## Non-goals

- No MongoDB, no Express/Fastify. Convex is the only database and backend (user decision).
- No real Slack/Discord. No production deployment.
- No image uploads, chat, ratings, or search beyond category filter.

## Anti-goals

- Bulky code, long files, or clever abstractions. Code must stay short and obvious (user rule: if two lines do it, use two lines).
- Secrets anywhere in code or exported workflow JSON.
- RBAC only in the UI.

## Stack (decided)

- Next.js (latest, App Router), TypeScript, Tailwind (latest), pnpm.
- Clerk for auth (hosted; user supplies keys; email+password sign-in enabled in Clerk).
- Convex for data + backend logic, **self-hosted in Docker** (backend + dashboard containers).
- n8n self-hosted in Docker.
- Mailpit in Docker as local SMTP catcher (inbox UI at `localhost:8025`).
- Latest Node LTS for all Node containers. Latest stable versions for every package (look up, don't assume).
- oxlint + oxfmt for lint/format, `tsc --noEmit`, vitest (+ `convex-test`) for tests, prek pre-commit hooks.

## Data model (Convex)

- `users`: clerkId, email, name, role (`admin` | `user`), isTrustedLender. Created/upserted on first sign-in. New users default to `user`.
- `tools`: ownerId, name, category, condition, description. Categories and conditions are constants.
- `loans`: toolId, borrowerId, lenderId, startDate, endDate, status (`pending` | `approved` | `declined` | `cancelled` | `returned`), timestamps.
- `notifications`: userId, loanId, type, title, body, read, **eventKey (unique, for idempotency)**.
- `automationEvents`: loanId (optional), kind (`request_notified`, `reminder_sent`, `workflow_failed`, …), status, detail, **eventKey (unique)**, createdAt. Powers the "Reminder sent 2 days ago" bonus and the admin failure view.

## Reviews (decided by user; details marked Claude's call)

- After a loan is **returned**, the borrower can leave **one review** for that loan: one form, one row in `loanReviews` (loanId, borrowerId, lenderId, toolId, lenderStars, lenderNote, toolStars, toolNote, platformStars, platformNote, createdAt).
  Form layout: `Lender rating: [stars]` / note on next line, `Tool rating: [stars]` / note, `Platform rating: [stars]` / note.
- The lender can rate the borrower for that loan: one row in `borrowerReviews` (loanId, lenderId, borrowerId, stars, note, createdAt).
- *Claude's call:* stars 1–5 required, notes optional with a max length (constant); one review per loan per side (enforced server-side, unique by loanId); not editable after submit; only the loan's borrower/lender can submit, only after `returned`.
- *Claude's call:* tool cards show average tool rating + count; lender's average shown next to their name; lender sees borrower's average on incoming requests (helps approve/decline); platform rating notes visible to admins only.
- *User decision:* the public page shows all three ratings: per tool its average tool rating and its lender's average rating (number only, no lender name or identity), plus the platform's overall average in the hero. Rating notes are never public.


- A tool can have several future bookings; approved date ranges must not overlap. Approval of an overlapping request is rejected server-side.
- Tool status shown as "On loan" when an approved loan covers today, otherwise "Available".
- Borrower cannot request their own tool. Borrower may cancel own pending request.
- Only the tool owner approves/declines; owner (or borrower) marks returned — builder decides which, owner by default.
- Overdue = approved, not returned, endDate before today.
- *Builder's call (Claude):* deleting a listing (owner or admin) is blocked while a loan is currently out; otherwise it cancels the tool's pending/upcoming loans, which notifies those borrowers.

## Who gets notified (builder's call, Claude)

| Event | Recipient |
|---|---|
| request created | lender |
| approved / declined | borrower |
| cancelled by borrower | lender |
| cancelled by listing removal | borrower |
| returned | borrower |
| overdue reminder | borrower |

One shared email layout with per-event title/body/button text; eventKey = `loanId:status` (reminders: `loanId:reminder:YYYY-MM-DD`).

## Trusted Lender (decided)

Badge only, toggled by admins. Shown next to the lender on signed-in views. Future idea (not built now): auto-grant when a lender keeps a high average over N bookings, e.g. >4 stars over 10 bookings, with thresholds configurable — record this in `docs/future-ideas.md`.

## Roles & RBAC (decided)

- Role lives in Convex `users.role`, never trusted from the client.
- Every public query/mutation resolves the caller via `ctx.auth.getUserIdentity()` → users row, then checks ownership/role in a service function.
- `admin`: remove any listing, view all loans, toggle Trusted Lender on a user, view automation failures.
- `user`: CRUD only own listings; act only on loans where they are borrower or lender.
- Public page uses a dedicated query returning only `name` and `category` of tools (no owner fields).

## Admin creation script (decided)

`pnpm create-admin <email> <password> [--update-password]`
- No Clerk user with that email → create it in Clerk (Backend API) with the password, then mark admin in Convex.
- Exists → always ensure admin role in Convex; change password only when `--update-password` is passed, otherwise skip and print that it skipped.
- Convex side uses an internal mutation invoked with the self-hosted admin key (upsert by clerkId so it works before the user's first login).

## Notifications (decided)

- **In-app always**: n8n writes notifications back to Convex; the app shows a bell with unread count and a list.
- **Email when SMTP is configured**: styled, clean HTML email templates (header, card, button, footer — not bare HTML). If SMTP is not configured the email step is skipped and logged. Locally, Mailpit is the SMTP server.

## n8n integration

**Outbound (Convex → n8n):** when a loan is created or changes status, the mutation schedules an internal action that POSTs a minimal payload to the n8n webhook: eventKey, event type, loanId, recipient (email + first name only), tool name, dates, status. Body signed with HMAC-SHA256 over `timestamp.body`, sent in headers. Action retries with backoff and records failures as `automationEvents`.

**Inbound (n8n → Convex HTTP endpoints):** every request signed the same way; Convex verifies signature with constant-time compare and rejects timestamps older than 5 minutes.
- `GET overdue-loans` → minimal overdue list.
- `POST notifications` → upsert by eventKey (idempotent).
- `POST reminders` → upsert reminder automationEvent + in-app notification keyed by `loanId + date` (idempotent: re-runs on the same day don't duplicate).
- `POST automation-errors` → record failure.

**Workflows (exported JSON in repo, no secrets):**
1. Request notification: Webhook → verify HMAC → write in-app notification → if SMTP set, send templated email → respond.
2. Overdue reminders: Schedule (daily) → fetch overdue → per loan: email (if SMTP) → write reminder back.
3. Error workflow: Error Trigger → POST to Convex automation-errors + log. Workflows 1 and 2 reference it; HTTP/email nodes use n8n retry-on-fail.

Secrets come from env vars / n8n credentials only. The shared HMAC secret is one env var used by both Convex and n8n.

## Frontend

- Atomic structure: `components/atoms`, `molecules`, `organisms`, `templates`; App Router pages compose them.
- Pages: `/` public (tagline "Borrow what you need. Lend what you don't.", read-only tool list, "Sign in to lend or borrow"), `/tools` (all tools with availability + category filter, request dialog), `/my-listings`, `/my-requests`, `/incoming`, `/admin` (all loans, all listings with remove, trusted lender toggle, automation failures).
- Each loan card shows recent automation activity ("Reminder sent 2 days ago").
- Nice, minimal layout.

## Code rules (user's, binding)

- Short, simple code; split into files; shared components wherever possible.
- Service/repository pattern in Convex: thin public functions → services (rules + RBAC) → repositories (db access).
- All constants in `constants/<file>.ts`; no hardcoded values.
- Don't `export` anything not imported elsewhere.
- One-line comments only, only where needed.
- oxfmt + oxlint configured; zero warnings.

## Repo deliverables

- `README.md`: setup (docker compose, Clerk, admin key, n8n import, Mailpit), env vars, architecture, security & data-minimization decisions, production-changes note.
- `memory.md`: full project summary for AI agents.
- `.claude/skills/*/SKILL.md` for project-specific know-how (e.g. Convex RBAC/service pattern, n8n workflows + signing, atomic frontend), auto-loaded via a project `CLAUDE.md`.
- `n8n/workflows/*.json`.
- `.env.example` files.
- Git commits small and granular, authored as **Abdullah Javaid <abdullahjavaid86@gmail.com>**, no Claude co-author line.

## Runtime layout (builder's call, Claude)

Next.js runs in compose too (dev mode, latest Node LTS). A one-shot `convex-deploy` step pushes Convex functions to the self-hosted backend using the generated admin key; browser talks to Convex via `localhost` ports, containers via service names.

## Left to the builder

- Exact folder layout inside the structure above, file names, Tailwind styling choices, component breakdown.
- How the self-hosted Convex admin key is generated and fed to the deploy step (script it if possible).
- How n8n workflows/credentials get imported (scripted import preferred).
- Retry counts and backoff numbers (as constants).
- Test scope: services/RBAC and HMAC verification at minimum.
