import { useErrorBoundary, useState } from "preact/hooks";

import { DEFAULT_USER_INPUTS, INPUT_CAPS } from "../lib/meal-planner/types";
import { PlanResults } from "./meal-planner/plan-results";
import { PlanSettingsFields } from "./meal-planner/plan-settings-fields";
import {
  boundaryMessageFor,
  PlannerBoundaryFallback,
  PlanStatusMessages,
} from "./meal-planner/plan-status-messages";
import { TagList } from "./meal-planner/tag-list";
import { TurnstileWidget } from "./meal-planner/turnstile-widget";
import { usePlanRequest } from "./meal-planner/use-plan-request";

interface MealPlannerFormProps {
  turnstileSiteKey?: string;
}

const MealPlannerForm = ({ turnstileSiteKey = "" }: MealPlannerFormProps) => {
  const [boundaryError, resetError] = useErrorBoundary() as [
    unknown,
    () => void,
  ];
  const [pantry, setPantry] = useState<string[]>(DEFAULT_USER_INPUTS.pantry);
  const [allergens, setAllergens] = useState<string[]>(
    DEFAULT_USER_INPUTS.allergens
  );

  const {
    handleSubmit,
    isLoading,
    resetStatus,
    setTurnstileToken,
    status,
    turnstileRef,
  } = usePlanRequest({
    pantry,
    allergens,
    turnstileSiteKey,
  });

  const boundaryMessage = boundaryMessageFor(boundaryError);

  if (boundaryMessage !== null) {
    return (
      <PlannerBoundaryFallback
        message={boundaryMessage}
        onRetry={() => {
          resetError();
          resetStatus();
        }}
      />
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

        <PlanSettingsFields disabled={isLoading} />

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

          <PlanStatusMessages status={status} />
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
