import type { PlanErrorBody } from "./types";

export const planHttpErrorMessage = (
  status: number,
  body: PlanErrorBody
): string => {
  if (status === 400) {
    return body.error ?? "Check your inputs and try again.";
  }
  if (status === 403) {
    return body.error ?? "Bot check failed. Refresh and try again.";
  }
  if (status === 429) {
    return (
      body.error ??
      "Daily plan limit reached for your network. Try again tomorrow."
    );
  }
  if (status === 503) {
    return (
      body.error ??
      "The planner is at capacity today. Please try again tomorrow."
    );
  }
  if (status === 501) {
    return body.error ?? "Plan generation is not wired up yet.";
  }
  return body.error ?? "Something went wrong generating your plan.";
};
