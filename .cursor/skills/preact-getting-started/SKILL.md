---
name: preact-getting-started
description: Set up Preact v11 with JSX, HTM, Vite, or bundler aliasing from React. Use when starting Preact, configuring JSX, or aliasing react to preact/compat.
---

# Preact Getting Started

Canonical docs: https://preactjs.com/guide/v11/getting-started.md

## When to use

- Bootstrapping or configuring Preact in a project
- Setting JSX transform / `importSource`
- Aliasing `react` / `react-dom` to `preact/compat`

## Hard rules

- Prefer ESM imports from `preact` (v11 is ESM-only `.mjs`).
- Automatic JSX: Babel/TS `jsxImportSource: "preact"` (or classic `pragma: "h"` + `Fragment`).
- React ecosystem packages need aliases to `preact/compat` (and `react/jsx-runtime` → `preact/jsx-runtime`).
- Keep a single Preact instance — do not load duplicate copies via CDN without `?external=preact`.
- HTM is the no-build JSX alternative (`htm.bind(h)` or `htm/preact`).

## Patterns

```js
// Babel automatic runtime
{
	"plugins": [
		["@babel/plugin-transform-react-jsx", {
			"runtime": "automatic",
			"importSource": "preact"
		}]
	]
}
```

```js
// Bundler aliases (webpack-style)
{
	react: 'preact/compat',
	'react-dom/test-utils': 'preact/test-utils',
	'react-dom': 'preact/compat',
	'react/jsx-runtime': 'preact/jsx-runtime'
}
```

## Repo notes

This repo uses **Astro + Preact islands** under `web/`, not standalone `create-preact` / Vite apps. Prefer Astro’s Preact integration over inventing a separate Vite Preact app. Use **pnpm** inside `web/`.

## Deeper detail

Fetch the canonical docs URL if the task needs full Vite CLI steps, Parcel/Rollup/Jest alias snippets, or import-map examples.
