import type { PlanRequestStatus } from "./use-plan-request";

interface PlanStatusMessagesProps {
  status: PlanRequestStatus;
}

export const PlanStatusMessages = ({ status }: PlanStatusMessagesProps) => (
  <>
    {status.kind === "loading" ? (
      <p
        aria-live="polite"
        class="animate-pulse-soft text-ink-soft text-center text-sm"
      >
        Drafting, critiquing, and building your grocery list. This can take a
        minute.
      </p>
    ) : null}

    {status.kind === "error" ? (
      <p
        aria-live="assertive"
        class="border-danger/30 bg-danger/5 text-danger rounded-md border px-3 py-3 text-sm"
        role="alert"
      >
        {status.message}
      </p>
    ) : null}
  </>
);

interface PlannerBoundaryFallbackProps {
  message: string;
  onRetry: () => void;
}

export const PlannerBoundaryFallback = ({
  message,
  onRetry,
}: PlannerBoundaryFallbackProps) => (
  <section class="animate-rise-delay mx-auto max-w-3xl px-6 pb-20">
    <div
      class="border-danger/30 bg-danger/5 text-danger space-y-4 rounded-xl border p-6"
      role="alert"
    >
      <p class="text-sm font-semibold">Something went wrong in the planner.</p>
      <p class="text-sm">{message}</p>
      <button
        class="bg-leaf hover:bg-leaf-deep rounded-md px-4 py-2 text-sm font-semibold text-white"
        onClick={onRetry}
        type="button"
      >
        Try again
      </button>
    </div>
  </section>
);

export const boundaryMessageFor = (boundaryError: unknown): string | null => {
  if (boundaryError === undefined || boundaryError === null) {
    return null;
  }
  if (boundaryError instanceof Error) {
    return boundaryError.message;
  }
  if (typeof boundaryError === "string") {
    return boundaryError;
  }
  return "Unexpected render error.";
};
