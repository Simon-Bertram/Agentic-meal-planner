import { TURNSTILE_ACTION } from "./types";

interface SiteverifyResponse {
  success?: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
}

export type TurnstileResult = { ok: true } | { ok: false; error: string };

const parseHostnames = (raw: string | undefined): Set<string> => {
  if (raw === undefined || raw.trim().length === 0) {
    return new Set();
  }
  return new Set(
    raw
      .split(",")
      .map((hostname) => hostname.trim().toLowerCase())
      .filter((hostname) => hostname.length > 0)
  );
};

const asSiteverifyResponse = (value: unknown): SiteverifyResponse | null => {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  return value;
};

export const verifyTurnstile = async (args: {
  token: string;
  secret: string;
  remoteIp: string;
  expectedHostnames: string | undefined;
}): Promise<TurnstileResult> => {
  const { token, secret, remoteIp, expectedHostnames } = args;

  if (token.length === 0 || token.length > 2048) {
    return { ok: false, error: "Bot check failed. Refresh and try again." };
  }

  const hostnames = parseHostnames(expectedHostnames);
  if (hostnames.size === 0) {
    return {
      ok: false,
      error: "Turnstile hostnames are not configured on the server.",
    };
  }

  let result: SiteverifyResponse | null;
  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(10_000),
        body: new URLSearchParams({
          secret,
          response: token,
          remoteip: remoteIp,
        }),
      }
    );
    if (!response.ok) {
      return { ok: false, error: "Bot check failed. Refresh and try again." };
    }
    result = asSiteverifyResponse(await response.json());
  } catch {
    return { ok: false, error: "Bot check failed. Refresh and try again." };
  }

  if (result === null) {
    return { ok: false, error: "Bot check failed. Refresh and try again." };
  }

  const hostname =
    typeof result.hostname === "string" ? result.hostname.toLowerCase() : "";

  if (
    result.success !== true ||
    result.action !== TURNSTILE_ACTION ||
    !hostnames.has(hostname)
  ) {
    return { ok: false, error: "Bot check failed. Refresh and try again." };
  }

  return { ok: true };
};
