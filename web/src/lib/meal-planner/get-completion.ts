import { GoogleGenAI } from "@google/genai";
import { env } from "cloudflare:workers";

import { GEMINI_MODEL, QUOTA_CAPS } from "./types";

const utcDateKey = (): string => new Date().toISOString().slice(0, 10);

const globalGeminiKey = (): string => `global:gemini:${utcDateKey()}`;

export class GeminiQuotaExceededError extends Error {
  constructor(message = "Global Gemini daily quota exceeded") {
    super(message);
    this.name = "GeminiQuotaExceededError";
  }
}

export const getGlobalGeminiCallCount = async (): Promise<number> => {
  const raw = await env.MEAL_PLANNER_QUOTAS.get(globalGeminiKey());
  const count = Number(raw ?? "0");
  return Number.isFinite(count) ? count : 0;
};

const recordGeminiCall = async (): Promise<void> => {
  const key = globalGeminiKey();
  const current = await getGlobalGeminiCallCount();
  await env.MEAL_PLANNER_QUOTAS.put(key, String(current + 1), {
    expirationTtl: 60 * 60 * 48,
  });
};

export interface GetCompletionArgs {
  apiKey: string;
  system: string;
  user: string;
}

/**
 * Gemini JSON-mode completion. Client is created per call so the API key
 * can come from Worker secrets at request time.
 */
export const getCompletion = async ({
  apiKey,
  system,
  user,
}: GetCompletionArgs): Promise<string> => {
  const used = await getGlobalGeminiCallCount();
  if (used >= QUOTA_CAPS.maxGeminiCallsPerDay) {
    throw new GeminiQuotaExceededError();
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: user,
    config: {
      systemInstruction: system,
      responseMimeType: "application/json",
    },
  });

  const { text } = response;
  if (typeof text !== "string" || text.trim().length === 0) {
    throw new Error("Gemini returned an empty response");
  }

  await recordGeminiCall();
  return text;
};
