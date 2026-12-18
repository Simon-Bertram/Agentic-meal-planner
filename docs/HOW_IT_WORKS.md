# How it works

## Part A — Shareable guide

### 1. What it is

Meal Planner is a public demo that turns what you already have into a pantry-first dinner plan and a shopping list for what’s still missing. You set people, days, daily calories, allergens, and budget; the app builds a day-by-day menu around your pantry. There are no user accounts—locale and prefs are browser-side where they exist, and the product is meant as a low-friction Cloudflare Workers demo, not a signed-in service.

### 2. User journey

You open the form: pantry comes first, then people, days, daily calories, budget, and allergens. You complete a Cloudflare Turnstile bot check and hit **Generate meal plan**. The UI shows “Planning dinners…” and notes that drafting, critiquing, and building the grocery list can take a minute. On success you get a day-by-day menu (dish, ingredients, calories, estimated cost), a total cost, and a shopping list that excludes pantry items. Failures surface as clear states: bad inputs, Turnstile failure, daily quota (`429`), or capacity (`503`).

### 3. How generation works

Generation is “agentic” in a simple sense: several model steps run in sequence and feed each other, rather than one single prompt. First the model **drafts** a dinner plan that prefers pantry items and respects calories, budget, and allergens. A second step **critiques** that plan (budget, calorie band, allergens, pantry use). If there are fixes or suggestions, a third step **revises** the plan. Critique and revise can repeat up to **MAX_PASSES = 3**, and stop early when the critique has nothing left to change. Finally a separate step builds a **grocery list** that deliberately omits ingredients already in the pantry.

### 4. System shape

The browser runs a static Astro shell with one interactive Preact island (`MealPlannerForm`). Submit hits `POST /api/plan` on the **same** Cloudflare Worker. The Worker validates the body, verifies Turnstile, enforces KV quotas, then calls Gemini (`gemini-2.5-flash-lite`) for structured JSON and returns `{ plan, shoppingList }`. The Gemini API key never leaves the Worker. The `python/` package is a Codecademy CLI learning reference (OpenAI `gpt-4o`) that mirrors the same draft → critique → revise → grocery idea; it is **not** the public production product.

### 5. Trust and limits

No accounts. Abuse and spend are controlled without login: Turnstile before any model call; **2** successful plans per IP per UTC day; **1** in-flight request per IP; a global KV cap of **80** Gemini calls per UTC day (~10 worst-case plans); failed generations do not burn the success quota. Calories and costs are LLM **estimates**, not medical advice or guaranteed prices. Soft demo spend ceiling is about **$5/month** (billing alert).

*Doc vs code today:* older agent docs still say the web app is “not scaffolded yet”—the Worker API and form pipeline already exist. The PRD describes locale prefs / `/api/locale`; the form currently sends hard-coded `US` / `USD` / `imperial` defaults.

### 6. Why these choices

One Worker keeps the UI, gates, and model calls in one deployable surface. `gemini-2.5-flash-lite` fits a cheap public demo. A single Preact island keeps interactivity small on a mostly static page. Soft quotas and a ~$5/mo ceiling protect cost without auth. V1 skips accounts and streaming so the story stays: submit, wait, get a plan.

### 7. Request path

```mermaid
sequenceDiagram
  participant User
  participant Form as MealPlannerForm
  participant API as POST_api_plan
  participant Gates as Turnstile_and_KV
  participant Loop as buildPlan_and_grocery
  participant Gemini as gemini_2_5_flash_lite

  User->>Form: Pantry prefs Turnstile Generate
  Form->>API: JSON UserInputs plus token
  API->>Gates: Validate verify quotas
  Gates-->>API: Allow or 403 429 503
  API->>Loop: buildPlan then grocery list
  Loop->>Gemini: Draft critique revise up to MAX_PASSES 3
  Loop->>Gemini: Grocery list excluding pantry
  Gemini-->>Loop: JSON plan and list
  Loop-->>API: plan shoppingList
  API-->>Form: 200 JSON response
  Form-->>User: Day-by-day plan plus list
```

---

## Part B — Spoken crib sheet

### ~60–90 second monologue

Meal Planner is a public demo that builds a pantry-first dinner plan and a shopping list for what’s left to buy—no accounts. You enter what you already have, plus people, days, calories, allergens, and budget, then pass a Turnstile bot check and generate. While you wait, the server drafts a plan, critiques it against those rules, revises if needed—up to three critique/revise passes—then builds a grocery list that skips pantry items. You get a day-by-day menu with calories and estimated costs, plus the list. Trust comes from server-side checks: Turnstile, per-network daily limits, and a global cap on model calls, with the Gemini key never in the browser. Under the hood it’s Astro and one Preact form on a single Cloudflare Worker calling `gemini-2.5-flash-lite`. There’s also a Python CLI in the repo—that’s the learning reference with the same agent loop, not the live product. Soft quotas keep a public demo near a roughly five-dollar monthly spend ceiling.

### If they dig deeper

- **Agent loop:** Draft once, then critique and revise up to `MAX_PASSES = 3` (stop early if the critique is clean), then a separate grocery-list call that excludes pantry.
- **Python vs web:** Python is the Codecademy OpenAI CLI reference; the public product is the TypeScript pipeline on the Worker with Gemini.
- **Turnstile + KV gates:** Bot check and IP/global KV quotas must pass before any Gemini call; success quota increments only after a finished plan.
- **Cost controls:** 2 successful plans per IP per UTC day, 1 in-flight per IP, 80 Gemini calls/day (~10 worst-case plans), soft ~$5/mo billing alert.
- **Latency:** One synchronous `/api/plan` request can run up to ~8 sequential model calls, so the UI wait of about a minute is expected.
