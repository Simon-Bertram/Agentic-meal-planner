import type { TargetedEvent } from "preact";
import { useErrorBoundary, useRef, useState } from "preact/hooks";

import type {
  MealPlan,
  PlanErrorBody,
  PlanResponse,
  ShoppingListItem,
  UserInputs,
} from "../lib/meal-planner/types";
import { DEFAULT_USER_INPUTS, INPUT_CAPS } from "../lib/meal-planner/types";
import { PlanResults } from "./meal-planner/plan-results";
import { TagList } from "./meal-planner/tag-list";
import type { TurnstileWidgetHandle } from "./meal-planner/turnstile-widget";
import { TurnstileWidget } from "./meal-planner/turnstile-widget";

if (import.meta.env.DEV && typeof window !== "undefined") {
  await import("preact/debug");
}

interface MealPlannerFormProps {
  turnstileSiteKey?: string;
}

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "success"; plan: MealPlan; shoppingList: ShoppingListItem[] };

const MIN_DAILY_CALORIES = 500;
const MIN_BUDGET = 1;

const errorMessageForStatus = (status: number, body: PlanErrorBody): string => {
  if (status === 400) {
    return body.error ?? "Check your inputs and try again.";
  }
  if (status === 403) {
    return body.error ?? "Bot check failed. Refresh and try again.";
  }
  if (status === 429) {
    return (
      body.error ??
      "Daily plan limit reached for your network. Try again tomorrow."
    );
  }
  if (status === 503) {
    return (
      body.error ??
      "The planner is at capacity today. Please try again tomorrow."
    );
  }
  if (status === 501) {
    return body.error ?? "Plan generation is not wired up yet.";
  }
  return body.error ?? "Something went wrong generating your plan.";
};

const readNumberField = (
  data: FormData,
  key: keyof Pick<UserInputs, "people" | "days" | "dailyCalories" | "budget">
): number | null => {
  const raw = data.get(key);
  if (typeof raw !== "string" || raw.trim().length === 0) {
    return null;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
};

const userInputsFromForm = (
  data: FormData,
  pantry: string[],
  allergens: string[]
): UserInputs | string => {
  const people = readNumberField(data, "people");
  const days = readNumberField(data, "days");
  const dailyCalories = readNumberField(data, "dailyCalories");
  const budget = readNumberField(data, "budget");

  if (
    people === null ||
    days === null ||
    dailyCalories === null ||
    budget === null
  ) {
    return "Enter valid numbers for people, days, calories, and budget.";
  }

  if (people < 1 || people > INPUT_CAPS.maxPeople) {
    return `People must be between 1 and ${INPUT_CAPS.maxPeople}.`;
  }
  if (days < 1 || days > INPUT_CAPS.maxDays) {
    return `Days must be between 1 and ${INPUT_CAPS.maxDays}.`;
  }
  if (dailyCalories < MIN_DAILY_CALORIES) {
    return `Daily calories must be at least ${MIN_DAILY_CALORIES}.`;
  }
  if (budget < MIN_BUDGET) {
    return `Budget must be at least $${MIN_BUDGET}.`;
  }

  return {
    people,
    days,
    dailyCalories,
    budget,
    pantry,
    allergens,
    country: DEFAULT_USER_INPUTS.country,
    currency: DEFAULT_USER_INPUTS.currency,
    measurementSystem: DEFAULT_USER_INPUTS.measurementSystem,
  };
};

const boundaryMessageFor = (boundaryError: unknown): string | null => {
  if (boundaryError === undefined || boundaryError === null) {
    return null;
  }
  if (boundaryError instanceof Error) {
    return boundaryError.message;
  }
  if (typeof boundaryError === "string") {
    return boundaryError;
  }
  return "Unexpected render error.";
};

const submitPlan = async (
  inputs: UserInputs,
  turnstileToken: string,
  turnstileRef: { current: TurnstileWidgetHandle | null },
  setStatus: (status: Status) => void
): Promise<void> => {
  try {
    const response = await fetch("/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...inputs,
        turnstileToken,
      }),
    });

    const body: PlanResponse & PlanErrorBody = await response.json();

    turnstileRef.current?.reset();

    if (!response.ok) {
      setStatus({
        kind: "error",
        message: errorMessageForStatus(response.status, body),
      });
      return;
    }

    if (body.plan === undefined || !Array.isArray(body.plan.menu)) {
      setStatus({
        kind: "error",
        message: "Unexpected response from the planner.",
      });
      return;
    }

    setStatus({
      kind: "success",
      plan: body.plan,
      shoppingList: Array.isArray(body.shoppingList) ? body.shoppingList : [],
    });
  } catch {
    turnstileRef.current?.reset();
    setStatus({
      kind: "error",
      message: "Network error. Check your connection and try again.",
    });
  }
};

const MealPlannerForm = ({ turnstileSiteKey = "" }: MealPlannerFormProps) => {
  const [boundaryError, resetError] = useErrorBoundary() as [
    unknown,
    () => void,
  ];
  const [pantry, setPantry] = useState<string[]>(DEFAULT_USER_INPUTS.pantry);
  const [allergens, setAllergens] = useState<string[]>(
    DEFAULT_USER_INPUTS.allergens
  );
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const turnstileRef = useRef<TurnstileWidgetHandle | null>(null);

  const isLoading = status.kind === "loading";
  const boundaryMessage = boundaryMessageFor(boundaryError);

  const handleSubmit = (event: TargetedEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (pantry.length === 0) {
      setStatus({
        kind: "error",
        message: "Add at least one pantry item to start.",
      });
      return;
    }

    if (turnstileSiteKey.length > 0 && turnstileToken === null) {
      setStatus({
        kind: "error",
        message: "Complete the bot check before generating a plan.",
      });
      return;
    }

    const parsed = userInputsFromForm(
      new FormData(event.currentTarget),
      pantry,
      allergens
    );
    if (typeof parsed === "string") {
      setStatus({ kind: "error", message: parsed });
      return;
    }

    setStatus({ kind: "loading" });

    void submitPlan(parsed, turnstileToken ?? "", turnstileRef, setStatus);
  };

  if (boundaryMessage !== null) {
    return (
      <section class="animate-rise-delay mx-auto max-w-3xl px-6 pb-20">
        <div
          class="border-danger/30 bg-danger/5 text-danger space-y-4 rounded-xl border p-6"
          role="alert"
        >
          <p class="text-sm font-semibold">
            Something went wrong in the planner.
          </p>
          <p class="text-sm">{boundaryMessage}</p>
          <button
            class="bg-leaf hover:bg-leaf-deep rounded-md px-4 py-2 text-sm font-semibold text-white"
            onClick={() => {
              resetError();
              setStatus({ kind: "idle" });
            }}
            type="button"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="planner-form-heading"
      class="animate-rise-delay mx-auto max-w-3xl px-6 pb-20"
    >
      <form
        class="border-line/80 bg-surface/80 space-y-10 rounded-xl border p-6 shadow-[0_1px_0_rgba(20,32,26,0.04)] backdrop-blur-sm sm:p-8"
        onSubmit={handleSubmit}
      >
        <div>
          <h2
            class="font-display text-ink text-xl font-semibold tracking-tight"
            id="planner-form-heading"
          >
            Your pantry &amp; preferences
          </h2>
          <p class="text-ink-soft mt-1 text-sm">
            Pantry comes first. Settings shape the plan around it.
          </p>
        </div>

        <TagList
          disabled={isLoading}
          hint="Ingredients you already have at home."
          label="Pantry"
          maxLength={INPUT_CAPS.maxTagLength}
          maxTags={INPUT_CAPS.maxPantry}
          onTagsChange={setPantry}
          placeholder="e.g. chickpeas"
          tags={pantry}
        />

        <fieldset class="grid gap-5 sm:grid-cols-2" disabled={isLoading}>
          <legend class="sr-only">Plan settings</legend>

          <label class="text-ink block space-y-2 text-sm font-semibold">
            People
            <input
              class="border-line focus:border-leaf focus:ring-leaf/20 block w-full rounded-md border bg-white/80 px-3 py-2 font-normal outline-none focus:ring-2"
              defaultValue={DEFAULT_USER_INPUTS.people}
              max={INPUT_CAPS.maxPeople}
              min={1}
              name="people"
              type="number"
            />
          </label>

          <label class="text-ink block space-y-2 text-sm font-semibold">
            Days
            <input
              class="border-line focus:border-leaf focus:ring-leaf/20 block w-full rounded-md border bg-white/80 px-3 py-2 font-normal outline-none focus:ring-2"
              defaultValue={DEFAULT_USER_INPUTS.days}
              max={INPUT_CAPS.maxDays}
              min={1}
              name="days"
              type="number"
            />
          </label>

          <label class="text-ink block space-y-2 text-sm font-semibold">
            Daily calories
            <input
              class="border-line focus:border-leaf focus:ring-leaf/20 block w-full rounded-md border bg-white/80 px-3 py-2 font-normal outline-none focus:ring-2"
              defaultValue={DEFAULT_USER_INPUTS.dailyCalories}
              min={MIN_DAILY_CALORIES}
              name="dailyCalories"
              step={50}
              type="number"
            />
          </label>

          <label class="text-ink block space-y-2 text-sm font-semibold">
            {`Budget (${DEFAULT_USER_INPUTS.currency})`}
            <input
              class="border-line focus:border-leaf focus:ring-leaf/20 block w-full rounded-md border bg-white/80 px-3 py-2 font-normal outline-none focus:ring-2"
              defaultValue={DEFAULT_USER_INPUTS.budget}
              min={MIN_BUDGET}
              name="budget"
              step={1}
              type="number"
            />
          </label>
        </fieldset>

        <TagList
          disabled={isLoading}
          hint="Foods to keep off the menu."
          label="Allergens"
          maxLength={INPUT_CAPS.maxTagLength}
          maxTags={INPUT_CAPS.maxAllergens}
          onTagsChange={setAllergens}
          placeholder="e.g. dairy"
          tags={allergens}
        />

        <div class="border-line space-y-4 border-t pt-8">
          <TurnstileWidget
            onToken={setTurnstileToken}
            ref={turnstileRef}
            siteKey={turnstileSiteKey}
          />

          <button
            class="bg-leaf hover:bg-leaf-deep focus-visible:outline-leaf w-full rounded-md px-5 py-3 text-base font-semibold text-white transition focus-visible:outline focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? "Planning dinners…" : "Generate meal plan"}
          </button>

          {isLoading ? (
            <p
              aria-live="polite"
              class="animate-pulse-soft text-ink-soft text-center text-sm"
            >
              Drafting, critiquing, and building your grocery list. This can
              take a minute.
            </p>
          ) : null}

          {status.kind === "error" ? (
            <p
              aria-live="assertive"
              class="border-danger/30 bg-danger/5 text-danger rounded-md border px-3 py-3 text-sm"
              role="alert"
            >
              {status.message}
            </p>
          ) : null}
        </div>
      </form>

      {status.kind === "success" ? (
        <div class="mt-12">
          <PlanResults plan={status.plan} shoppingList={status.shoppingList} />
        </div>
      ) : null}
    </section>
  );
};

export default MealPlannerForm;
