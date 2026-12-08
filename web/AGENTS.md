# AGENTS.md — web/

Nested playbook for this package. Repo-wide product rules, module map, API gates, KV, and DevEnv: see [../AGENTS.md](../AGENTS.md) and [../PRD.md](../PRD.md).

## Commands (run inside `web/`)

- `pnpm install` | `pnpm dev` (`http://localhost:4321`) | `pnpm build` | `pnpm preview`
- `pnpm check` / `pnpm fix` (ultracite check / fix)
- `pnpm exec wrangler …` (never `npx`)

## Stack reminders

- Astro shell + one Preact island (`MealPlannerForm`, `client:load`)
- Shared pipeline under `src/lib/meal-planner/`; API at `src/pages/api/plan.ts`
- Before Preact edits: read matching [`.cursor/skills/preact-*`](../.cursor/skills/) (see root)
- API / KV routes: `export const prerender = false`

## Lint / format

Ultracite (Oxlint + Oxfmt) owns mechanical style. Do not restate those rules here. Use the ultracite skill for init/upgrade/troubleshoot.

## Docs (only when needed)

- Astro MCP / [docs.astro.build](https://docs.astro.build) for routing, `.astro` components, framework islands, styling
- Skip generic Next/React/i18n/content-collections guidance unless the task needs it

## Don’t

- Bun, `npm create`, `npx`, ESLint/Prettier
- `GEMINI_API_KEY` or Turnstile secrets in client code
- Treat React/Next patterns as defaults (`className`, `forwardRef`, `next/image`)
