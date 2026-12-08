/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare namespace Cloudflare {
  interface Env {
    GEMINI_API_KEY?: string;
    PUBLIC_TURNSTILE_SITE_KEY?: string;
    TURNSTILE_HOSTNAMES?: string;
    TURNSTILE_SECRET_KEY?: string;
  }
}
