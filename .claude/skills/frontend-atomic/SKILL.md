---
name: frontend-atomic
description: Use when adding or changing UI in src/ (pages, components, hooks) for LendLoop — atomic design, copy constants, Convex hooks and Clerk usage.
---

# Frontend (LendLoop)

## Structure (atomic)

- `atoms/`: single elements, no data fetching (Button, Input, Badge, Stars, Heading).
- `molecules/`: small combos of atoms, no Convex (FormField, RatingSummary, ToolTag, StatusBadge, CategoryFilter, ConfirmButton).
- `organisms/`: features that may call Convex (Header, NotificationBell, BrowseToolCard, LoanCard, LoanActions, ReviewForm, AdminPanels).
- `templates/`: page skeletons (PageShell, AdminShell, AdminPage, RequireSignIn).
- `organisms/admin/`: one table per admin route, built on `DataTable`.
- `src/app/**/page.tsx`: composes organisms inside a template. Keep pages short.

Reuse before adding: `ToolTag` is the one visual motif (manila hang tag) for tools; loans use plain panels.

## Rules

- Lists: app pages use `useSearch` + `useLoadMoreList` + `PagedList` (load more); admin pages use `useSearch` + `usePagedTable` + `DataTable` (Prev/Next). Never fetch whole collections.
- Responsive by default: test at 390px; tables scroll horizontally, chips scroll, dialogs are full width on phones.
- All user-facing text comes from `constants/copy.ts` (or `constants/errors.ts` / `reviews.ts`). No string literals in JSX.
- Auth-only Convex queries use `useAuthedQuery(api.x.y, args)`, never raw `useQuery` (avoids throwing before the user row is synced).
- Mutations go through `useAction().run(() => mutation(args))` to surface `ConvexError` text via `ErrorText`.
- Clerk Core 3: `<Show when="signed-in">` / `<Show when="signed-out">`; route protection is in `src/proxy.ts` (`PROTECTED_ROUTES` in `constants/nav.ts`).
- Tool names are limited HTML: render them with the `RichText` atom, never raw `dangerouslySetInnerHTML`.
- Transient messages use `useToast()(message)` (`ToastProvider` in `AppProviders`); it survives client-side redirects.
- No `alert`/`confirm`; use `ConfirmButton` for destructive actions.
- Theme tokens are in `src/app/globals.css` (`ink`, `board`, `tag`, `hazard`, `go`, `stop`, `line`). Fonts: Bricolage Grotesque (display) and Public Sans (body).
- Keep components small; don't export what isn't imported elsewhere.

## Verify

`pnpm check`, then `pnpm build` (catches Clerk/Next prerender issues), then view http://localhost:3000.
