---
name: n8n-integration
description: Use when touching n8n/workflows, scripts/n8n-import.sh, convex/http.ts, convex/webhooks.ts or anything about signatures, notifications, reminders or the email template in LendLoop.
---

# n8n integration (LendLoop)

## Contract

- HMAC-SHA256 hex over `${timestamp}.${rawBody}`. Headers `x-lendloop-signature` and `x-lendloop-timestamp`. Reject if more than 300s off. Secret: `LENDLOOP_HMAC_SECRET` (env in both Convex and n8n).
- Convex → n8n: `webhooks.deliver` posts to `N8N_WEBHOOK_URL` (`/webhook/lendloop-loan-event`) with `{eventKey,event,loanId,recipient{email,firstName},actor{firstName},toolName,toolNameHtml,startDate,endDate,status}`. `actor` is the other person on the loan; `toolNameHtml` is pre-sanitized by Convex and is the only value inserted into email HTML unescaped.
- n8n → Convex (`http://convex-backend:3211`): `GET /n8n/overdue-loans`, `POST /n8n/notifications {loanId,event}`, `POST /n8n/reminders {loanId,date,emailed}`, `POST /n8n/automation-errors {workflow,executionId,message}`.
- Never add free text or recipient ids to write-backs. Convex derives recipients, copy and idempotency keys.

## Workflows (ids are fixed; other workflows reference them)

| id                 | name                    | role                                                                                          |
| ------------------ | ----------------------- | --------------------------------------------------------------------------------------------- |
| `lendloopLoanEvt1` | Loan event notification | webhook → verify → write in-app notification → Send email only if `created` → respond         |
| `lendloopOverdue1` | Overdue reminders       | daily 09:00 + "Run now" → fetch overdue → Send email per loan → write reminder                |
| `lendloopSendMail` | Send email              | sub-workflow; single email template (Render email Code node); skips if `SMTP_ENABLED != true` |
| `lendloopErrorWf1` | Error handler           | error trigger → POST automation-errors                                                        |

The Send email node uses `onError: continueErrorOutput`; callers write back first, then a "Fail on email error(s)" Code node throws so failures still reach the error workflow. Code nodes must return plain `{ json }` items (returning `$input.all()` directly fails in n8n 2.x task runners).

All main workflows set `settings.errorWorkflow = lendloopErrorWf1`; HTTP and email nodes use `retryOnFail` (3 tries, 5s).

## Editing

1. Edit in the n8n UI (http://localhost:5678), then export: `docker compose exec n8n n8n export:workflow --id=<id> --pretty --output=/tmp/wf.json` and `docker compose cp n8n:/tmp/wf.json n8n/workflows/<file>.json`.
2. Before committing, confirm no secret values: `rg -n "password|secret" n8n/workflows` should only show `$env.*` names. Credentials are referenced by id `lendloopSmtpCred` only.
3. Re-import with `./scripts/n8n-import.sh` (imports, publishes, restarts n8n).

## Testing

- Manual run: `docker compose exec -e N8N_RUNNERS_BROKER_PORT=5690 n8n n8n execute --id=lendloopOverdue1`.
- Emails: Mailpit at http://localhost:8025 (API `/api/v1/messages`).
- Failure path: `docker compose stop mailpit`, trigger an event, check admin → Automation failures.
- Escape every user value in email HTML (`esc()` in Render email).
