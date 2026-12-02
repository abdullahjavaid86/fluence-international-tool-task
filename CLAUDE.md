# LendLoop — agent instructions

Read `memory.md` first for the full picture. `AGENTS.md` has Next.js 16 notes (read `node_modules/next/dist/docs/` before using unfamiliar Next APIs).

## Load the matching project skill before editing

- `convex/**` → `convex-backend` skill (`.claude/skills/convex-backend/SKILL.md`)
- `n8n/**`, `convex/http.ts`, `convex/webhooks.ts`, `scripts/n8n-import.sh` → `n8n-integration` skill
- `src/**` → `frontend-atomic` skill

## House rules (from the project owner)

- Simple, short code; split files by responsibility; reuse shared components.
- Every literal goes in `constants/<file>.ts`; never hardcode values.
- Don't `export` anything that isn't imported elsewhere.
- One-line comments only where they explain why.
- Backend uses service/repository layering in Convex; Convex is the only database.
- Latest stable packages, pinned exactly; Node 24 LTS.
- `pnpm check` must pass with zero warnings (oxlint, oxfmt, tsc, vitest). Write the failing test first.
- Commits: small and granular, author `Abdullah Javaid <abdullahjavaid86@gmail.com>`, no AI co-author lines.
- Keep `memory.md` current when behavior or structure changes.
