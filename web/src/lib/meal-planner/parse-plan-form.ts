import { userInputsSchema } from "./schemas";
import type { UserInputs } from "./types";
import { DEFAULT_USER_INPUTS } from "./types";

export type ParsePlanFormResult =
  | { ok: true; value: UserInputs }
  | { ok: false; message: string };

const readNumberField = (
  data: FormData,
  key: keyof Pick<UserInputs, "people" | "days" | "dailyCalories" | "budget">
): number | undefined => {
  const raw = data.get(key);
  if (typeof raw !== "string" || raw.trim().length === 0) {
    return undefined;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
};

export const parsePlanForm = (
  data: FormData,
  pantry: string[],
  allergens: string[]
): ParsePlanFormResult => {
  const people = readNumberField(data, "people");
  const days = readNumberField(data, "days");
  const dailyCalories = readNumberField(data, "dailyCalories");
  const budget = readNumberField(data, "budget");

  if (
    people === undefined ||
    days === undefined ||
    dailyCalories === undefined ||
    budget === undefined
  ) {
    return {
      ok: false,
      message: "Enter valid numbers for people, days, calories, and budget.",
    };
  }

  const parsed = userInputsSchema.safeParse({
    people,
    days,
    dailyCalories,
    budget,
    pantry,
    allergens,
    country: DEFAULT_USER_INPUTS.country,
    currency: DEFAULT_USER_INPUTS.currency,
    measurementSystem: DEFAULT_USER_INPUTS.measurementSystem,
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Check your inputs and try again.",
    };
  }

  return { ok: true, value: parsed.data };
};
