---
name: convex-backend
description: Use when adding or changing anything in convex/ — schema, queries, mutations, HTTP actions, RBAC, or Convex tests in LendLoop.
---

# Convex backend (LendLoop)

## Layers

1. `convex/<domain>.ts`: public/internal functions. Only `args` validators plus a one-line handler that calls a service. No logic.
2. `convex/services/<domain>.ts`: business rules and access control. Always start with `requireUser(ctx)` or `requireAdmin(ctx)` from `lib/auth.ts`, then check ownership (`loan.lenderId === user._id`, etc.). Fail with `fail(ERRORS.x)` from `lib/errors.ts` (throws `ConvexError` with user-facing text).
3. `convex/repositories/<table>.ts`: `ctx.db` access only (`get`, `withIndex` queries, `insert`, `patch`). No auth, no rules.

Avoid import cycles between services: shared helpers go in `services/shared.ts`. oxlint enforces `import/no-cycle`.

## Rules

- Every literal lives in `constants/` (messages in `constants/errors.ts`, statuses in `constants/loans.ts`). Import with relative paths from `convex/` (`../../constants/x`).
- Enumerations use `literals(CONSTANT_TUPLE)` from `lib/validators.ts` in both the schema and args.
- Don't export what nothing imports. One-line comments only for "why".
- Anything n8n writes must be idempotent: derive an `eventKey` server-side and upsert (`recordEvent`, `insertNotificationOnce`).
- Return explicit field picks, never `...doc` spreads, so internal ids stay server-side. n8n-facing mutations take raw string ids and use `ctx.db.normalizeId`.
- List queries take `pagedArgs` and return `mapPage(await page…(...), map)`; use a search index when `searchTerm(search)` is set. New searchable fields need a schema `searchIndex` and, for existing rows, a step in `migrations:backfillSearchText`.
- Public queries must return minimal fields. The public page never gets owner identity or notes.

## Tests (TDD)

- Colocate `convex/<name>.test.ts`. Use `setup()` and `asUser(t, name, role)` from `convex/test.helpers.ts`.
- Use `t.withIdentity` for auth, `t.fetch` for HTTP routes (sign with `lib/hmac.ts`), and `vi.useFakeTimers()` + `t.finishAllScheduledFunctions(vi.runAllTimers)` for scheduled actions. Stub `fetch` with `vi.stubGlobal` and env with `vi.stubEnv`.
- Write the failing test first, run `pnpm test`, implement, rerun, then `pnpm check`.

## Commands

- `pnpm exec convex codegen` after changing function signatures (needs the local backend running).
- `pnpm exec convex dev --once` pushes to the self-hosted backend.
- `pnpm exec convex run --identity '{"subject":"lia","name":"Lia","email":"lia@example.com"}' tools:mine` for manual checks.
