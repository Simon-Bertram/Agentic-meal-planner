import type { TargetedEvent } from "preact";
import { useRef, useState } from "preact/hooks";

import { parsePlanForm } from "../../lib/meal-planner/parse-plan-form";
import { requestPlan } from "../../lib/meal-planner/request-plan";
import type { MealPlan, ShoppingListItem } from "../../lib/meal-planner/types";
import type { TurnstileWidgetHandle } from "./turnstile-widget";

export type PlanRequestStatus =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "success"; plan: MealPlan; shoppingList: ShoppingListItem[] };

interface UsePlanRequestOptions {
  allergens: string[];
  pantry: string[];
  turnstileSiteKey: string;
}

export const usePlanRequest = ({
  pantry,
  allergens,
  turnstileSiteKey,
}: UsePlanRequestOptions) => {
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [status, setStatus] = useState<PlanRequestStatus>({ kind: "idle" });
  const turnstileRef = useRef<TurnstileWidgetHandle | null>(null);

  const isLoading = status.kind === "loading";

  const resetStatus = (): void => {
    setStatus({ kind: "idle" });
  };

  const handleSubmit = (event: TargetedEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (pantry.length === 0) {
      setStatus({
        kind: "error",
        message: "Add at least one pantry item to start.",
      });
      return;
    }

    if (turnstileSiteKey.length === 0) {
      setStatus({
        kind: "error",
        message:
          "Turnstile is not configured. Add PUBLIC_TURNSTILE_SITE_KEY to web/.dev.vars and restart the dev server.",
      });
      return;
    }

    if (turnstileToken === null) {
      setStatus({
        kind: "error",
        message: "Complete the bot check before generating a plan.",
      });
      return;
    }

    const parsed = parsePlanForm(
      new FormData(event.currentTarget),
      pantry,
      allergens
    );
    if (!parsed.ok) {
      setStatus({ kind: "error", message: parsed.message });
      return;
    }

    setStatus({ kind: "loading" });

    void (async () => {
      const result = await requestPlan(parsed.value, turnstileToken);
      turnstileRef.current?.reset();
      if (!result.ok) {
        setStatus({ kind: "error", message: result.message });
        return;
      }
      setStatus({
        kind: "success",
        plan: result.plan,
        shoppingList: result.shoppingList,
      });
    })();
  };

  return {
    handleSubmit,
    isLoading,
    resetStatus,
    setTurnstileToken,
    status,
    turnstileRef,
  };
};
