import { getCompletion } from "./get-completion";
import { MEAL_PLAN_SCHEMA } from "./meal-plan-schema";
import { parseMealPlanJson } from "./parse-model-json";
import type { MealPlan, UserInputs } from "./types";

export const revisePlan = async (
  plan: MealPlan,
  fixes: string[],
  suggestions: string[],
  inputs: UserInputs,
  apiKey: string
): Promise<MealPlan> => {
  const system = `You are an experienced registered dietician who revises meal plans.`;

  const user = `
    <instructions>
    Your task is to apply the following fixes and suggestions to the proposed plan:
    ${JSON.stringify(plan, null, 2)}

    Here are the mandatory fixes:
    ${JSON.stringify(fixes, null, 2)}

    Optional but welcome suggestions:
    ${JSON.stringify(suggestions, null, 2)}

    Constraints to preserve:
    - Budget <= ${inputs.budget} ${inputs.currency}
    - About ${inputs.dailyCalories} calories per person per day
    - Avoid allergens: ${inputs.allergens.join(", ")}
    - Prefer pantry: ${inputs.pantry.join(", ")}
    - Country ${inputs.country}; ${inputs.measurementSystem} units

    Apply every fix. Use suggestions only if they don't break any of the rules.
    Return the **updated** plan as plain JSON (same schema, no extra text).
    </instructions>

    <schema>
    Return your answer as pure JSON (no markdown, no comments) that matches the following schema:
    ${MEAL_PLAN_SCHEMA}
    </schema>
    `;

  const raw = await getCompletion({ apiKey, system, user });
  return parseMealPlanJson(raw);
};
