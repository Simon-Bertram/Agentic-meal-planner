import { planHttpErrorMessage } from "./plan-http-error";
import type {
  MealPlan,
  PlanErrorBody,
  PlanResponse,
  ShoppingListItem,
  UserInputs,
} from "./types";

export type RequestPlanResult =
  | { ok: true; plan: MealPlan; shoppingList: ShoppingListItem[] }
  | { ok: false; message: string };

export const requestPlan = async (
  inputs: UserInputs,
  turnstileToken: string
): Promise<RequestPlanResult> => {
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

    if (!response.ok) {
      return {
        ok: false,
        message: planHttpErrorMessage(response.status, body),
      };
    }

    if (body.plan === undefined || !Array.isArray(body.plan.menu)) {
      return {
        ok: false,
        message: "Unexpected response from the planner.",
      };
    }

    return {
      ok: true,
      plan: body.plan,
      shoppingList: Array.isArray(body.shoppingList) ? body.shoppingList : [],
    };
  } catch {
    return {
      ok: false,
      message: "Network error. Check your connection and try again.",
    };
  }
};
