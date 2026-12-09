// @ts-check
import cloudflare from "@astrojs/cloudflare";
import preact from "@astrojs/preact";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// Cloudflare + Preact: keep one Preact instance across Vite's `astro`/`ssr`
// environments, and prebundle debug/devtools so the first `/` request does
// not trigger a mid-request optimizeDeps reload (that race leaves workerd
// with mismatched Preact copies → hooks `__H` crash).
const preactOptimizeDeps = [
  "preact",
  "preact/hooks",
  "preact/jsx-runtime",
  "preact/jsx-dev-runtime",
  "preact/debug",
  "preact/devtools",
  "@astrojs/preact/server.js",
];

// https://astro.build/config
export default defineConfig({
  session: false,
  integrations: [preact()],
  adapter: cloudflare({
    imageService: "passthrough",
  }),
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      dedupe: ["preact", "preact/hooks"],
    },
    optimizeDeps: {
      include: preactOptimizeDeps,
    },
  },
});
