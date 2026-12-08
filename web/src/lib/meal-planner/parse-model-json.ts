import { z } from "zod";

import type { CritiqueResult, MealPlan, ShoppingListItem } from "./types";

const mealPlanSchema = z.object({
  menu: z.array(
    z.object({
      day: z.string(),
      dish: z.string(),
      ingredients: z.array(z.string()),
      calories: z.number(),
      estimated_cost_usd: z.number(),
    })
  ),
  total_cost: z.number(),
});

const critiqueSchema = z.object({
  fixes: z.array(z.string()).default([]),
  suggestions: z.array(z.string()).default([]),
});

const grocerySchema = z.object({
  shopping_list: z
    .array(
      z.object({
        item: z.string(),
        estimated_quantity: z.string(),
      })
    )
    .default([]),
});

const parseUnknownJson = (raw: string): unknown => {
  const parsed: unknown = JSON.parse(raw);
  return parsed;
};

export const parseMealPlanJson = (raw: string): MealPlan =>
  mealPlanSchema.parse(parseUnknownJson(raw));

export const parseCritiqueJson = (raw: string): CritiqueResult =>
  critiqueSchema.parse(parseUnknownJson(raw));

export const parseGroceryListJson = (raw: string): ShoppingListItem[] =>
  grocerySchema.parse(parseUnknownJson(raw)).shopping_list;
