---
name: preact-api-reference
description: Preact API exports — render, hydrate, h, Fragment, createContext, createPortal, and compat helpers. Use when looking up Preact core or compat APIs.
---

# Preact API Reference

Canonical docs: https://preactjs.com/guide/v11/api-reference.md

## When to use

- Looking up core exports (`render`, `h`, `hydrate`, …)
- Choosing core vs `preact/compat` APIs
- Portals, children helpers, memo/lazy/Suspense

## Hard rules

- **`render(vnode, container)`** — never call the component function yourself (`render(<App />)`, not `render(App())`).
- **`hydrate`** for SSR/prerendered HTML; `render` for client-only mounts.
- **`h` / `createElement`**, **`Fragment`**, **`cloneElement`**, **`toChildArray`**, **`isValidElement`**, **`createContext`**, **`createRef`**.
- **`createPortal`** is in **core** in Preact 11 (still re-exported from compat).
- Prefer `toChildArray` over React `Children.*` unless on compat.
- Compat extras: `Children`, `PureComponent`, `memo`, `forwardRef` (usually unnecessary in pure Preact 11), `StrictMode` (alias of Fragment), `Suspense`, `lazy`.
- Hooks: see `preact-hooks`; debug internals: see `preact-debugging` / `preact/debug`.

## Patterns

```jsx
import { render, hydrate, createPortal, Fragment } from 'preact'

render(<App />, document.getElementById('app'))

createPortal(<Modal />, document.getElementById('modal-root'))
```

```jsx
// Wrong
render(App(), root)
// Right
render(<App />, root)
```

## Repo notes

Astro owns most page SSR; islands hydrate via Astro’s client directives. Reach for `preact-render-to-string` only if you explicitly need Preact SSR strings outside Astro.

## Deeper detail

Fetch the canonical docs URL for `preact/jsx-runtime`, `preact/test-utils`, and debug helper signatures.
