# AGENTS.md — Meal Planner

Engineering playbook for AI agents working in this repo.

Product features and limits: see [PRD.md](PRD.md).  
Dev Container setup details: see [.devcontainer/README.md](.devcontainer/README.md).  
Preact island skills: [`.cursor/skills/preact-*`](.cursor/skills/) (see [Web app → Preact skills](#preact-skills)).  
Package-local agent notes for the web app: [web/AGENTS.md](web/AGENTS.md).

## Repo snapshot

Two products share one repo:

| Area | Role | Stack |
|------|------|--------|
| `python/` | Codecademy Python CLI / reference | Python 3.15, `uv`, OpenAI `gpt-4o` |
| `web/` | Production web app | Astro + Preact, pnpm, Gemini on one Cloudflare Worker |

When building the web app, **leave the Python package untouched** — do not convert or delete it. Mirror its behavior in TypeScript under `web/` instead.

## Layout

- `python/` — uv project root (`src/meal_planner/`, `pyproject.toml`, `.env`, study docs)
- `web/` — Astro app root (see [web/AGENTS.md](web/AGENTS.md) for package commands)
- `.devcontainer/` — Node 24 + pinned pnpm + uv

## Python CLI (current)

```bash
cd python
uv sync
uv run python src/meal_planner/build_plan.py   # real pipeline
uv run python src/meal_planner/meal_plan.py    # draft only
uv run meal-planner                            # stub — not the pipeline
```

- Always use **uv-managed Python 3.15** from [`python/.python-version`](python/.python-version).
- **Never** use `/usr/bin/python3` (image system Python is for **node-gyp only**).
- Secrets: [`python/.env`](python/.env.example) → `OPENAI_API_KEY` (see [python/docs/env-and-dotenv.md](python/docs/env-and-dotenv.md)).
- Conventions: keep constraints in `user_inputs.py`; planners take that dict; snake_case keys (`people`, `days`, `daily_calories`, `allergens`, `budget`, `pantry`); separate system vs user prompts; wrap sections in `<instructions>` / `<schema>`; JSON mode + `json.loads`.
- Flow: draft → critique/revise loop (`MAX_PASSES = 3`) → grocery list. See [python/docs/wiring-user-inputs-to-meal-plan.md](python/docs/wiring-user-inputs-to-meal-plan.md).

### Python pitfalls

- Bare sibling imports (`from get_completion import …`) only work when running files as scripts; prefer package/relative imports when changing imports.
- `critique_plan.py` currently swaps `get_completion` positional args vs other modules — fix carefully; do not copy that pattern.
- `get_completion.py` constructs the OpenAI client at import time (needs `OPENAI_API_KEY`).
- A full `build_plan.py` run can make up to ~8 live `gpt-4o` calls.

## Web app (`web/`)

### Decisions

- Astro with **Preact islands** (not full React)
- TypeScript port of the agent workflow on the **same** Worker via `@astrojs/cloudflare`
- Ultracite (Oxlint + Oxfmt) in `web/` only — **no Turborepo / Nx**
- Production model: `gemini-2.5-flash-lite` (not OpenAI)
- One interactive island (`MealPlannerForm` with `client:load`); static Astro shell for brand/layout

### Preact skills

Project skills under [`.cursor/skills/`](.cursor/skills/) distill Preact v11 guide behavior for agents.

- **Why**: Model defaults often assume React; these skills lock Preact v11 APIs and gotchas for the Astro island UI.
- **How**: Read the matching `preact-*` skill before writing or editing Preact under `web/`. Fetch the skill’s canonical docs URL only when you need fuller examples or edge cases.
- **When**:
  - Building/editing the island or components → `preact-components`, `preact-hooks`, `preact-typescript`
  - Form / Turnstile submit UX → `preact-forms`, `preact-refs`
  - React habits / events / `class` / styles → `preact-differences-to-react`
  - Shared fine-grained UI state → `preact-signals` (only if hooks/context are insufficient)
  - Tests → `preact-testing-library`; debug warnings → `preact-debugging`
  - Setup, upgrades, or API lookup → `preact-getting-started`, `preact-upgrade-guide`, `preact-api-reference`
  - Rare/advanced (custom elements, SSR helpers, `options`, iso routing, no-build, root fragments) → load that named skill only when the task needs it; skip for normal island work

### Module map

Put shared logic under `web/src/lib/meal-planner/`:

| Python | TypeScript |
|--------|------------|
| `meal_plan.py` | `draft-meal-plan.ts` + shared schemas/types |
| `critique_plan.py` | `critique-plan.ts` |
| `revise_plan.py` | `revise-plan.ts` + `build-grocery-list.ts` |
| `build_plan.py` | `build-plan.ts` (`MAX_PASSES = 3`) |
| `get_completion.py` | `get-completion.ts` (Gemini JSON / schema mode) |

Same prompts, schemas, and loop behavior as Python. API uses camelCase `UserInputs`; map to the same prompt values the Python snake_case dict uses today.

### API route

`web/src/pages/api/plan.ts` (`prerender = false`):

1. Zod-validate body  
2. Verify Turnstile server-side  
3. Enforce KV abuse gates (see [PRD.md](PRD.md))  
4. `buildPlan` → grocery list  
5. Return `{ plan, shoppingList }`

Do not call Gemini until every gate passes. Do not increment success quota on failed generations. Never expose `GEMINI_API_KEY` to the browser.

### Scaffold notes (when creating `web/`)

- **pnpm only** inside the container — see [.devcontainer/README.md](.devcontainer/README.md)
- `packageManager` must match Dockerfile `PNPM_VERSION` (documented as `12.26.0`)
- Copy [`.devcontainer/npmrc.web.example`](.devcontainer/npmrc.web.example) → `web/.npmrc`
- Ultracite: `pnpm dlx ultracite@latest init --linter oxlint --frameworks astro --type-aware` inside `web/`
- After `wrangler.jsonc` exists, create KV `MEAL_PLANNER_QUOTAS` (+ preview) and paste ids — see [Adding Workers KV](#adding-workers-kv-to-this-astro-project)

### Adding Workers KV to this Astro project

Preconditions (verify first, don't assume):

- `@astrojs/cloudflare` is installed and configured in [`web/astro.config.mjs`](web/astro.config.mjs).
- Output is server or static with per-route `export const prerender = false`. KV bindings do not work on a purely static site. API routes such as [`web/src/pages/api/plan.ts`](web/src/pages/api/plan.ts) already set `prerender = false`.
- [`web/wrangler.jsonc`](web/wrangler.jsonc) exists. Run all Wrangler commands from `web/` (`wrangler` is a package dependency — use `pnpm exec wrangler`, never `npx`).

#### 1. Create the namespace

```bash
cd web
pnpm exec wrangler kv namespace create MEAL_PLANNER_QUOTAS
pnpm exec wrangler kv namespace create MEAL_PLANNER_QUOTAS --preview
```

Copy the returned ids — each is a 32-char hex string. Namespace IDs are public and safe to commit.

#### 2. Add the binding

Paste into [`web/wrangler.jsonc`](web/wrangler.jsonc) (replace the placeholders):

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "kv_namespaces": [
    {
      "binding": "MEAL_PLANNER_QUOTAS",
      "id": "<NAMESPACE_ID>",
      "preview_id": "<PREVIEW_NAMESPACE_ID>"
    }
  ]
}
```

- `binding` must be a valid JS identifier (e.g. `MEAL_PLANNER_QUOTAS`). It does not need to match the Cloudflare dashboard title.
- `preview_id` is for `wrangler dev --remote`. Not needed with remote bindings or plain local simulated KV.
- This project sets `session: false` in Astro config. If Astro sessions are enabled later, Wrangler auto-provisions a `SESSION` namespace — don't duplicate it.
- Do not add `kv_namespaces` to `astro.config.*`; bindings live only in the Wrangler config.

#### 3. Generate types

```bash
cd web
pnpm exec wrangler types
```

This writes [`web/worker-configuration.d.ts`](web/worker-configuration.d.ts) with `Env` including `MEAL_PLANNER_QUOTAS: KVNamespace`. Do not hand-write the `Env` interface if this file exists.

#### 4. Access it in code

Preferred (current adapter / Astro 5+):

```ts
import { env } from "cloudflare:workers";

const value = await env.MEAL_PLANNER_QUOTAS.get("some-key");
```

Legacy adapter versions only:

```ts
const kv = Astro.locals.runtime.env.MEAL_PLANNER_QUOTAS;
```

Any `.astro` page or API route that touches KV must have `export const prerender = false;` at the top of the file. Quota gates for `/api/plan` use this binding (see [PRD.md](PRD.md)).

#### 5. Local development

- `astro dev` / `wrangler dev` uses a local simulated KV by default — keys written in production will read as `null` locally.
- To hit real data, set `"remote": true` on the binding, or seed local data:

```bash
cd web
pnpm exec wrangler kv key put --binding=MEAL_PLANNER_QUOTAS "some-key" "some-value" --local
```

#### 6. Deploy

```bash
cd web
pnpm exec wrangler deploy
```

Binding changes require a redeploy to take effect. If the project deploys via Pages/Git integration instead, add the binding in the dashboard under Settings → Bindings → KV namespace and redeploy.

#### Rules for the agent

- Never use KV as a counter or for anything written more than ~1×/second to the same key — writes are rate-limited and reads are edge-cached (eventually consistent, up to ~60s). Soft demo quotas in [PRD.md](PRD.md) stay well under that.
- Use namespaced keys (`ip:203.0.113.1:2026-11-24`, `global:gemini:2026-11-24`) rather than many namespaces.
- Set `expirationTtl` on cache-like entries instead of manual cleanup.
- Don't put secrets in KV values — use Secrets Store or `pnpm exec wrangler secret`.
- Don't add `kv_namespaces` to `astro.config.*`; bindings live only in the Wrangler config.

## DevEnv hard rules

Do not undo these (already implemented in the Dev Container):

| Rule | Detail |
|------|--------|
| Runtime / PM | **Node + pnpm only**. Reject Bun runtime and Bun-as-PM. Use `pnpm create` / `pnpm dlx` — never `npm create` / `npx` (they drop `package-lock.json`). |
| pnpm pin | Dockerfile `PNPM_VERSION` and `web/package.json` `packageManager` must match. Do not `corepack prepare pnpm@latest`. |
| No global `CI=1` | Breaks outdated lockfiles and changes Astro/Vite. Keep installs non-interactive via Corepack / `COREPACK_ENABLE_DOWNLOAD_PROMPT=0` only. |
| Secrets | Worker secrets (`GEMINI_API_KEY`, Turnstile) → `web/.dev.vars` / Wrangler secrets — **not** `containerEnv`. Host `CLOUDFLARE_*` in `containerEnv` is Wrangler CLI/deploy only. |
| Store / volumes | Per-repo named volumes. `web/.npmrc` sets `store-dir=~/.local/share/pnpm/store`. Run pnpm **inside `web/`**, not the repo root. |
| allowBuilds | Approve real install scripts: `esbuild`, `workerd`, and `sharp` only if it is a dependency. |
| Node 24 | Maintenance LTS on purpose. Do not “upgrade” the image blindly because Active LTS moved. |
| Ports | Daily app URL is **4321**. Port **8788** is preview / `wrangler dev` only (not **8787** — Cursor MCP OAuth binds that). |
| KV | Not created by Docker. Create `MEAL_PLANNER_QUOTAS` (+ preview) with Wrangler; paste into `wrangler.jsonc`. Full steps: [Adding Workers KV](#adding-workers-kv-to-this-astro-project). |
| Formatters | Ultracite (Oxlint + Oxfmt) in `web/` only. Oxfmt formats `.astro`; Astro extension stays for language features. |
| HMR | If macOS bind-mount watches flake, set Vite `server.watch.usePolling` — not global polling by default. |
| gitignore | Prefer `**/.dev.vars`, `**/.wrangler`, `web/node_modules`, `web/dist`, `**/.astro`. |
| Do not add | Alchemy, ESLint/Prettier, Drizzle, MDX, `libvips`/`sharp` unless needed, monorepo builders, or COPY of secrets into images. |

## Do / don’t

**Do**

- Mirror Python workflow behavior in the TypeScript port
- Keep `web/` (pnpm) and `python/` (`uv`) isolated
- Enforce [PRD.md](PRD.md) abuse gates before any Gemini call
- Use pnpm + Ultracite in `web/` only
- Link agents to [PRD.md](PRD.md) for product numbers

**Don’t**

- Delete or convert `python/`
- Add Turborepo, Nx, Bun, Alchemy, or auth for v1
- Put `GEMINI_API_KEY` in the client or `containerEnv`
- Skip Turnstile / KV caps
- Stream critique passes in v1
- Commit `.env` or `.dev.vars`
- Print secret values
- Point Python work at system `/usr/bin/python3`
