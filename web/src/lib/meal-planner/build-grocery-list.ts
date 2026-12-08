import { getCompletion } from "./get-completion";
import { parseGroceryListJson } from "./parse-model-json";
import type { MealPlan, ShoppingListItem, UserInputs } from "./types";

export const buildGroceryList = async (
  plan: MealPlan,
  inputs: UserInputs,
  apiKey: string
): Promise<ShoppingListItem[]> => {
  const system = `You are a registered dietician who builds grocery lists.`;

  const user = `
    <instructions>
    Using the dinner plan below, create a shopping list for one week of groceries.
    Do **not** include any ingredients that are already in the pantry:
    (${inputs.pantry.join(", ")}).

    Express estimated_quantity using ${inputs.measurementSystem} units.
    Shoppers are in country ${inputs.country}; prices conceptually in ${inputs.currency}.

    Return JSON exactly like this:
    {"shopping_list": [{"item": "","estimated_quantity":""}]}

    Plan JSON:
    ${JSON.stringify(plan, null, 2)}
    </instructions>
    `;

  const raw = await getCompletion({ apiKey, system, user });
  return parseGroceryListJson(raw);
};
