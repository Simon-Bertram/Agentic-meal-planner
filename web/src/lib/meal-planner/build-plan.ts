import { critiquePlan } from "./critique-plan";
import { draftMealPlan } from "./draft-meal-plan";
import { revisePlan } from "./revise-plan";
import type { MealPlan, UserInputs } from "./types";

export const MAX_PASSES = 3;

const refinePlan = async (
  plan: MealPlan,
  inputs: UserInputs,
  apiKey: string,
  remainingPasses: number
): Promise<MealPlan> => {
  if (remainingPasses <= 0) {
    return plan;
  }

  const critique = await critiquePlan(plan, inputs, apiKey);
  if (critique.fixes.length === 0 && critique.suggestions.length === 0) {
    return plan;
  }

  const revised = await revisePlan(
    plan,
    critique.fixes,
    critique.suggestions,
    inputs,
    apiKey
  );

  return await refinePlan(revised, inputs, apiKey, remainingPasses - 1);
};

export const buildPlan = async (
  inputs: UserInputs,
  apiKey: string
): Promise<MealPlan> => {
  const draft = await draftMealPlan(inputs, apiKey);
  return await refinePlan(draft, inputs, apiKey, MAX_PASSES);
};
