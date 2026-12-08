---
name: preact-server-side-rendering
description: Server-render Preact with preact-render-to-string — strings, async, and streams. Use when SSR/prerendering Preact trees or snapshotting JSX output.
---

# Preact Server-Side Rendering

Canonical docs: https://preactjs.com/guide/v11/server-side-rendering.md

## When to use

- Rendering Preact to HTML strings
- Async Suspense SSR (`renderToStringAsync`)
- Node/Web Streams SSR
- JSX/pretty/shallow snapshot rendering

## Hard rules

- Package: **`preact-render-to-string`** (for Preact 11 use ≥ **6.8.2**).
- Sync: `renderToString(vnode)`.
- Async/Suspense: `await renderToStringAsync(vnode)`.
- Streams: `renderToPipeableStream` (Node) or `renderToReadableStream` (Web Streams).
- `/jsx` helpers: `{ jsx, pretty, shallow, xml }` options for tests/snapshots.
- Client follow-up uses Preact **`hydrate`**, not a full client `render`, when HTML was pre-rendered.
- Note: `preact-render-to-string` may still append `px` to numeric styles while core client does not — prefer explicit units to avoid hydration mismatch.

## Patterns

```jsx
import { renderToString, renderToStringAsync } from 'preact-render-to-string'

const html = renderToString(<App />)
const asyncHtml = await renderToStringAsync(<AppWithSuspense />)
```

## Repo notes

Astro handles page SSR/SSG; the interactive island hydrates on the client. Do not add a parallel Preact SSR pipeline unless a task explicitly needs `preact-render-to-string`.

## Deeper detail

Fetch the canonical docs URL for stream handler examples and JSX mode options.
