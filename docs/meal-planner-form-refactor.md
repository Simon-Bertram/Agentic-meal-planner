# MealPlannerForm refactor guide

This note explains why the Preact meal-planner form was split the way it was. It is for the web developer maintaining the island—not a product or agent playbook.

## Why refactor

[`web/src/components/meal-planner-form.tsx`](../web/src/components/meal-planner-form.tsx) was ~400 lines. The problem was not “too many lines” in the abstract. One file owned:

- FormData parsing and validation
- `fetch` to `/api/plan` and response shape checks
- HTTP status → user-facing error strings
- Local UI state (pantry, allergens, Turnstile, loading/error/success)
- The full form JSX (repeated number fields, status copy, error boundary fallback)

That mix made the happy path hard to scan and made validation easy to drift from the Worker. Length was a symptom of mixed responsibilities.

What was already fine and stayed put:

- One Astro island entry (`MealPlannerForm` with `client:load`)
- Uncontrolled number inputs + `FormData` on submit
- Existing pieces: `TagList`, `TurnstileWidget`, `PlanResults`

## Principles we applied (and which we did not)

**Applied (Clean Code / Clean Architecture spirit):**

- Pure logic lives outside Preact components so it can be reasoned about and tested without rendering.
- One module, one reason to change (parse vs HTTP vs status UI).
- Prefer explicit results (`{ ok: true, value }` / `{ ok: false, message }`) over `UserInputs | string`.
- Keep the island as composition: wire state, render sections, defer work to helpers/hook.

**Not applied:**

- No `domain/` / `application/` / `infrastructure/` trees, use-case classes, or DI containers. This is one form posting to one Worker route. Full Clean Architecture ceremony would add ceremony without matching the problem size.

## Module map

```text
MealPlannerForm (composition)
  ├── TagList (pantry / allergens)
  ├── PlanSettingsFields
  ├── TurnstileWidget
  ├── PlanStatusMessages / PlannerBoundaryFallback
  ├── PlanResults
  └── usePlanRequest
        ├── parsePlanForm  → userInputsSchema (Zod)
        └── requestPlan    → planHttpErrorMessage
```

| Module | Role |
|--------|------|
| [`web/src/lib/meal-planner/parse-plan-form.ts`](../web/src/lib/meal-planner/parse-plan-form.ts) | FormData + pantry/allergens → object → [`userInputsSchema.safeParse`](../web/src/lib/meal-planner/schemas.ts). Same Zod schema the API uses. |
| [`web/src/lib/meal-planner/request-plan.ts`](../web/src/lib/meal-planner/request-plan.ts) | `POST /api/plan`, JSON parse, success shape check. Returns a result; does **not** call `setState`. |
| [`web/src/lib/meal-planner/plan-http-error.ts`](../web/src/lib/meal-planner/plan-http-error.ts) | Maps HTTP status (+ optional body `error`) to a single user message. |
| [`web/src/components/meal-planner/use-plan-request.ts`](../web/src/components/meal-planner/use-plan-request.ts) | Owns request status, Turnstile token/ref, submit gates (empty pantry, missing site key/token), and Turnstile reset after the request. |
| [`web/src/components/meal-planner/plan-settings-fields.tsx`](../web/src/components/meal-planner/plan-settings-fields.tsx) | People / days / calories / budget fieldset; shared `NumberField` to avoid copy-paste classes. |
| [`web/src/components/meal-planner/plan-status-messages.tsx`](../web/src/components/meal-planner/plan-status-messages.tsx) | Loading and error alerts, plus the error-boundary fallback UI. |
| [`web/src/components/meal-planner-form.tsx`](../web/src/components/meal-planner-form.tsx) | Heading → pantry → settings → allergens → Turnstile → Generate → status → results. |

Pantry-empty and Turnstile-not-ready checks stay in the hook: they are UX gates, not fields collected via FormData.

## UX choice: Turnstile above Generate

Previously the submit button sat above the widget. Users could hit **Generate meal plan** before noticing the bot check, then get an error that felt unrelated.

Turnstile now sits above the button so “complete the check, then generate” reads as one path. Status messages stay next to that action block.

## What we rejected

### Formisch (and form libraries generally)

[Formisch](https://formisch.dev/) is a solid Preact form library (schema-first, small bundle, field-level errors, field arrays). It was a poor fit here:

| App reality | Mismatch |
|-------------|----------|
| API already validates with **Zod** | Formisch requires **Valibot** → dual schemas or a migration |
| Pain was file organization and HTTP/status | A form lib does not own fetch, Turnstile, or API error mapping |
| Pantry/allergens are chip `TagList`s | Field arrays target repeated named inputs, not chip UIs |
| Four number fields + submit | Library features exceed the form’s complexity |

We kept FormData + uncontrolled fields (see the Preact forms skill in-repo) and Zod as the single schema stack. Revisit Formisch only if a future form is deeply nested *and* the stack is willing to standardize on Valibot end-to-end.

### Other non-goals of this refactor

- Locale preferences UI (separate PRD feature)
- Streaming critique passes
- Changing the `/api/plan` contract or KV / Turnstile gates

## How to extend without undoing the split

| Change | Put it here |
|--------|-------------|
| New or tighter input rules | [`schemas.ts`](../web/src/lib/meal-planner/schemas.ts) (client parse picks them up via `parsePlanForm`) |
| Friendlier empty-number message or FormData quirks | [`parse-plan-form.ts`](../web/src/lib/meal-planner/parse-plan-form.ts) |
| New API status copy | [`plan-http-error.ts`](../web/src/lib/meal-planner/plan-http-error.ts) |
| Request headers, retries, response shape | [`request-plan.ts`](../web/src/lib/meal-planner/request-plan.ts) |
| Submit gates, loading/success state machine | [`use-plan-request.ts`](../web/src/components/meal-planner/use-plan-request.ts) |
| Another settings control (still FormData) | [`plan-settings-fields.tsx`](../web/src/components/meal-planner/plan-settings-fields.tsx) |
| Loading / error / boundary presentation | [`plan-status-messages.tsx`](../web/src/components/meal-planner/plan-status-messages.tsx) |
| Section order or island wiring | [`meal-planner-form.tsx`](../web/src/components/meal-planner-form.tsx) |

If a change needs Preact hooks *and* HTTP *and* Zod in the same function, pause—that usually means the seam should stay and the work should be split again.
