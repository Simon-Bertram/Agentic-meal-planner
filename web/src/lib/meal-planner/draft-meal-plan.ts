import { getCompletion } from "./get-completion";
import { MEAL_PLAN_SCHEMA } from "./meal-plan-schema";
import { parseMealPlanJson } from "./parse-model-json";
import type { MealPlan, UserInputs } from "./types";

export const draftMealPlan = async (
  inputs: UserInputs,
  apiKey: string
): Promise<MealPlan> => {
  const system = `You are a registered dietician who writes weekly dinner plans.`;

  const user = `
    <instructions>
    Your task is to create a ${inputs.days}-day **dinner** plan for a family of ${inputs.people} people.

    - Assign around ${inputs.dailyCalories} calories *per person* each day.
    - Keep your estimated total cost less than or equal to ${inputs.budget} ${inputs.currency}.
    - One or more of the family members have the following allergies: ${inputs.allergens.join(", ")}.
    Do not include any dishes that contain these allergens.
    - Plan for shoppers in country ${inputs.country}. Use ${inputs.measurementSystem} units for ingredient quantities.
    - Cost estimates and total_cost must be in ${inputs.currency} (field name estimated_cost_usd still holds the numeric amount in that currency).
    IMPORTANT: we already have these ingredients on hand:
    ${inputs.pantry.join(", ")}
    Use as MANY of those pantry items as you reasonably can while still meeting the other constraints.
    </instructions>

    <schema>
    Return your answer as pure JSON (no markdown, no comments) that matches the following schema:
    ${MEAL_PLAN_SCHEMA}
    </schema>
    `;

  const raw = await getCompletion({ apiKey, system, user });
  return parseMealPlanJson(raw);
};
