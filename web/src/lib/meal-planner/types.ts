export type MeasurementSystem = "metric" | "imperial";

export interface UserInputs {
  allergens: string[];
  budget: number;
  country: string;
  currency: string;
  dailyCalories: number;
  days: number;
  measurementSystem: MeasurementSystem;
  pantry: string[];
  people: number;
}

export interface MenuItem {
  calories: number;
  day: string;
  dish: string;
  estimated_cost_usd: number;
  ingredients: string[];
}

export interface MealPlan {
  menu: MenuItem[];
  total_cost: number;
}

export interface CritiqueResult {
  fixes: string[];
  suggestions: string[];
}

export interface ShoppingListItem {
  estimated_quantity: string;
  item: string;
}

export interface PlanResponse {
  plan: MealPlan;
  shoppingList: ShoppingListItem[];
}

export interface PlanErrorBody {
  error?: string;
}

export const DEFAULT_USER_INPUTS: UserInputs = {
  people: 2,
  days: 7,
  dailyCalories: 2000,
  allergens: ["peanuts", "shellfish", "gluten"],
  budget: 110,
  pantry: ["rice", "lentils", "frozen spinach"],
  country: "US",
  currency: "USD",
  measurementSystem: "imperial",
};

export const INPUT_CAPS = {
  maxDays: 7,
  maxPeople: 8,
  maxPantry: 20,
  maxAllergens: 15,
  maxTagLength: 40,
} as const;

export const QUOTA_CAPS = {
  maxSuccessfulPlansPerIpPerDay: 2,
  maxGeminiCallsPerDay: 80,
  inFlightTtlSeconds: 180,
} as const;

export const TURNSTILE_ACTION = "plan" as const;

export const GEMINI_MODEL = "gemini-2.5-flash-lite" as const;
