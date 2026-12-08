import type { RefObject } from "preact";
import { useEffect, useRef } from "preact/hooks";

import { TURNSTILE_ACTION } from "../../lib/meal-planner/types";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          action?: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

export interface TurnstileWidgetHandle {
  reset: () => void;
}

interface TurnstileWidgetProps {
  onToken: (token: string | null) => void;
  ref?: RefObject<TurnstileWidgetHandle | null>;
  siteKey: string;
}

const SCRIPT_ID = "cf-turnstile-script";
const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

const waitForScriptLoad = async (script: HTMLElement): Promise<void> => {
  // oxlint-disable-next-line promise/avoid-new -- bridge script load events to async/await
  await new Promise<void>((resolve, reject) => {
    script.addEventListener(
      "load",
      () => {
        resolve();
      },
      { once: true }
    );
    script.addEventListener(
      "error",
      () => {
        reject(new Error("Failed to load Turnstile"));
      },
      { once: true }
    );
  });
};

const mountScriptTag = (script: HTMLScriptElement): void => {
  // Cloudflare DOM typings merge Element.append/appendChild with BodyInit overloads.
  // Call through the prototype to keep a Node-based signature for TypeScript.
  HTMLElement.prototype.appendChild.call(document.head, script);
};

const loadTurnstileScript = async (): Promise<void> => {
  if (window.turnstile) {
    return;
  }

  const existing = document.querySelector(`#${SCRIPT_ID}`);
  if (existing instanceof HTMLScriptElement) {
    await waitForScriptLoad(existing);
    return;
  }

  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.src = SCRIPT_SRC;
  script.async = true;
  const loaded = waitForScriptLoad(script);
  mountScriptTag(script);
  await loaded;
};

export const TurnstileWidget = ({
  siteKey,
  onToken,
  ref,
}: TurnstileWidgetProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;

  useEffect(() => {
    if (ref !== undefined) {
      ref.current = {
        reset: () => {
          const widgetId = widgetIdRef.current;
          if (widgetId !== null) {
            window.turnstile?.reset(widgetId);
          }
          onTokenRef.current(null);
        },
      };
    }

    return () => {
      if (ref !== undefined) {
        ref.current = null;
      }
    };
  }, [ref]);

  useEffect(() => {
    let cancelled = false;

    if (siteKey.length > 0 && containerRef.current !== null) {
      const mountWidget = async () => {
        try {
          await loadTurnstileScript();
          if (cancelled || containerRef.current === null || !window.turnstile) {
            return;
          }

          widgetIdRef.current = window.turnstile.render(containerRef.current, {
            sitekey: siteKey,
            action: TURNSTILE_ACTION,
            callback: (token) => {
              onTokenRef.current(token);
            },
            "expired-callback": () => {
              onTokenRef.current(null);
            },
            "error-callback": () => {
              onTokenRef.current(null);
            },
          });
        } catch {
          if (!cancelled) {
            onTokenRef.current(null);
          }
        }
      };

      void mountWidget();
    }

    return () => {
      cancelled = true;
      const widgetId = widgetIdRef.current;
      widgetIdRef.current = null;
      if (widgetId !== null) {
        window.turnstile?.remove(widgetId);
      }
    };
  }, [siteKey]);

  if (siteKey.length === 0) {
    return (
      <p class="border-line text-ink-soft rounded-md border border-dashed bg-white/50 px-3 py-3 text-sm">
        Turnstile site key not configured. Add{" "}
        <code class="font-mono text-xs">PUBLIC_TURNSTILE_SITE_KEY</code> to{" "}
        <code class="font-mono text-xs">web/.dev.vars</code> for bot checks.
      </p>
    );
  }

  return <div class="min-h-16.25" ref={containerRef} />;
};
