import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

import { buildGroceryList } from "../../lib/meal-planner/build-grocery-list";
import { buildPlan } from "../../lib/meal-planner/build-plan";
import { GeminiQuotaExceededError } from "../../lib/meal-planner/get-completion";
import {
  assertGeminiBudgetAvailable,
  assertIpSuccessQuota,
  clientIpFromRequest,
  incrementSuccessQuota,
  releaseInFlight,
  tryAcquireInFlight,
} from "../../lib/meal-planner/quotas";
import { planRequestSchema } from "../../lib/meal-planner/schemas";
import type {
  PlanErrorBody,
  PlanResponse,
  UserInputs,
} from "../../lib/meal-planner/types";
import { verifyTurnstile } from "../../lib/meal-planner/verify-turnstile";

export const prerender = false;

const jsonResponse = (
  body: PlanResponse | PlanErrorBody,
  status: number
): Response => Response.json(body, { status });

export const POST: APIRoute = async ({ request }) => {
  if (
    request.headers.get("content-type")?.includes("application/json") !== true
  ) {
    return jsonResponse({ error: "Expected application/json body" }, 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  const parsed = planRequestSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid request body";
    return jsonResponse({ error: message }, 400);
  }

  const { turnstileToken, ...inputs } = parsed.data;
  const userInputs: UserInputs = inputs;

  const geminiKey = env.GEMINI_API_KEY;
  const turnstileSecret = env.TURNSTILE_SECRET_KEY;
  if (
    typeof geminiKey !== "string" ||
    geminiKey.length === 0 ||
    typeof turnstileSecret !== "string" ||
    turnstileSecret.length === 0
  ) {
    return jsonResponse(
      { error: "Planner is misconfigured. Missing server secrets." },
      503
    );
  }

  const ip = clientIpFromRequest(request);

  const turnstile = await verifyTurnstile({
    token: turnstileToken,
    secret: turnstileSecret,
    remoteIp: ip,
    expectedHostnames: env.TURNSTILE_HOSTNAMES,
  });
  if (!turnstile.ok) {
    return jsonResponse({ error: turnstile.error }, 403);
  }

  const geminiBudget = await assertGeminiBudgetAvailable();
  if (!geminiBudget.ok) {
    return jsonResponse({ error: geminiBudget.error }, geminiBudget.status);
  }

  const ipQuota = await assertIpSuccessQuota(ip);
  if (!ipQuota.ok) {
    return jsonResponse({ error: ipQuota.error }, ipQuota.status);
  }

  const inFlight = await tryAcquireInFlight(ip);
  if (!inFlight.ok) {
    return jsonResponse({ error: inFlight.error }, inFlight.status);
  }

  try {
    const plan = await buildPlan(userInputs, geminiKey);
    const shoppingList = await buildGroceryList(plan, userInputs, geminiKey);
    await incrementSuccessQuota(ip);
    return jsonResponse({ plan, shoppingList }, 200);
  } catch (error) {
    if (error instanceof GeminiQuotaExceededError) {
      return jsonResponse(
        {
          error: "The planner is at capacity today. Please try again tomorrow.",
        },
        503
      );
    }
    const message =
      error instanceof Error ? error.message : "Plan generation failed";
    return jsonResponse({ error: message }, 502);
  } finally {
    await releaseInFlight(ip);
  }
};
