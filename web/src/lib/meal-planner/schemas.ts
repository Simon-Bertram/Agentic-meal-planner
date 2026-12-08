import { z } from "zod";

import { isCurrencyValidForCountry } from "./locale";
import { DEFAULT_USER_INPUTS, INPUT_CAPS } from "./types";

const tagString = z.string().trim().min(1).max(INPUT_CAPS.maxTagLength);

export const userInputsSchema = z
  .object({
    people: z.number().int().min(1).max(INPUT_CAPS.maxPeople),
    days: z.number().int().min(1).max(INPUT_CAPS.maxDays),
    dailyCalories: z.number().min(500).max(10_000),
    allergens: z.array(tagString).max(INPUT_CAPS.maxAllergens),
    budget: z.number().min(1).max(1_000_000),
    pantry: z.array(tagString).min(1).max(INPUT_CAPS.maxPantry),
    country: z
      .string()
      .trim()
      .length(2)
      .regex(/^[A-Za-z]{2}$/u)
      .transform((value) => value.toUpperCase())
      .default(DEFAULT_USER_INPUTS.country),
    currency: z
      .string()
      .trim()
      .length(3)
      .regex(/^[A-Za-z]{3}$/u)
      .transform((value) => value.toUpperCase())
      .default(DEFAULT_USER_INPUTS.currency),
    measurementSystem: z
      .enum(["metric", "imperial"])
      .default(DEFAULT_USER_INPUTS.measurementSystem),
  })
  .refine((data) => isCurrencyValidForCountry(data.country, data.currency), {
    message: "currency must match the mapped currency for country",
    path: ["currency"],
  });

export const planRequestSchema = userInputsSchema.and(
  z.object({
    turnstileToken: z.string().min(1).max(2048),
  })
);

export type PlanRequest = z.infer<typeof planRequestSchema>;
