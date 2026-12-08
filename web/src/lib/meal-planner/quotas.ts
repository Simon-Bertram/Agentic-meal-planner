import { env } from "cloudflare:workers";

import { getGlobalGeminiCallCount } from "./get-completion";
import { QUOTA_CAPS } from "./types";

const utcDateKey = (): string => new Date().toISOString().slice(0, 10);

const successKey = (ip: string): string => `ip:${ip}:${utcDateKey()}:success`;

const inFlightKey = (ip: string): string => `ip:${ip}:inflight`;

export const clientIpFromRequest = (request: Request): string => {
  const cfIp = request.headers.get("CF-Connecting-IP");
  if (cfIp !== null && cfIp.trim().length > 0) {
    return cfIp.trim();
  }
  const forwarded = request.headers.get("X-Forwarded-For");
  if (forwarded !== null) {
    const first = forwarded.split(",")[0]?.trim();
    if (first !== undefined && first.length > 0) {
      return first;
    }
  }
  return "unknown";
};

export type QuotaBlock =
  | { ok: true }
  | { ok: false; status: 429 | 503; error: string };

export const assertGeminiBudgetAvailable = async (): Promise<QuotaBlock> => {
  const used = await getGlobalGeminiCallCount();
  if (used >= QUOTA_CAPS.maxGeminiCallsPerDay) {
    return {
      ok: false,
      status: 503,
      error: "The planner is at capacity today. Please try again tomorrow.",
    };
  }
  return { ok: true };
};

export const assertIpSuccessQuota = async (ip: string): Promise<QuotaBlock> => {
  const raw = await env.MEAL_PLANNER_QUOTAS.get(successKey(ip));
  const count = Number(raw ?? "0");
  if (
    Number.isFinite(count) &&
    count >= QUOTA_CAPS.maxSuccessfulPlansPerIpPerDay
  ) {
    return {
      ok: false,
      status: 429,
      error: "Daily plan limit reached for your network. Try again tomorrow.",
    };
  }
  return { ok: true };
};

export const tryAcquireInFlight = async (ip: string): Promise<QuotaBlock> => {
  const key = inFlightKey(ip);
  const existing = await env.MEAL_PLANNER_QUOTAS.get(key);
  if (existing !== null) {
    return {
      ok: false,
      status: 429,
      error:
        "A plan is already generating for your network. Try again shortly.",
    };
  }
  await env.MEAL_PLANNER_QUOTAS.put(key, "1", {
    expirationTtl: QUOTA_CAPS.inFlightTtlSeconds,
  });
  return { ok: true };
};

export const releaseInFlight = async (ip: string): Promise<void> => {
  await env.MEAL_PLANNER_QUOTAS.delete(inFlightKey(ip));
};

export const incrementSuccessQuota = async (ip: string): Promise<void> => {
  const key = successKey(ip);
  const raw = await env.MEAL_PLANNER_QUOTAS.get(key);
  const count = Number(raw ?? "0");
  const next = Number.isFinite(count) ? count + 1 : 1;
  await env.MEAL_PLANNER_QUOTAS.put(key, String(next), {
    expirationTtl: 60 * 60 * 48,
  });
};
