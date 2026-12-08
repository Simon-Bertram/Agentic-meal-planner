import { getCompletion } from "./get-completion";
import { parseCritiqueJson } from "./parse-model-json";
import type { CritiqueResult, MealPlan, UserInputs } from "./types";

export const critiquePlan = async (
  plan: MealPlan,
  inputs: UserInputs,
  apiKey: string
): Promise<CritiqueResult> => {
  const system = `You are a registered dietician QA inspector who critiques meal plans.`;

  const user = `
    <instructions>
    Here is the proposed plan (raw JSON):

    ${JSON.stringify(plan, null, 2)}

    Check for rule violations:

    1. The total cost should be less than or equal to ${inputs.budget} ${inputs.currency}.
    2. Each day's calories must be within +15% of the target calories ${inputs.dailyCalories}.
    3. NONE of these allergens should be in any of the dishes: ${inputs.allergens.join(", ")}.
    4. *Every* pantry item (${inputs.pantry.join(", ")}) must be used in at least one dish.
    Bonus points for using them more often.
    5. Ingredient quantities should use ${inputs.measurementSystem} units; pricing language should fit country ${inputs.country}.

    Put any violations inside **fixes**.

    Then think of nice-to-have tweaks (better variety, seasonal veg, quicker prep, etc.). Put those
    ideas in **suggestions**.
    </instructions>

    <schema>
    Reply with JSON matching this schema:
    {"fixes": [], "suggestions": []}
    Output only the JSON, nothing else. No markdown backticks, no comments, no extra text.
    </schema>
    `;

  // Fixed vs Python critique_plan.py which swapped system/user into get_completion.
  const raw = await getCompletion({ apiKey, system, user });
  return parseCritiqueJson(raw);
};
