---
name: preact-upgrade-guide
description: Upgrade Preact 10.x apps to Preact 11 — breaking changes, ESM, refs, styles, and compat moves. Use when upgrading Preact or hitting v11 migration errors.
---

# Preact Upgrade Guide (10 → 11)

Canonical docs: https://preactjs.com/guide/v11/upgrade-guide.md

## When to use

- Bumping Preact from 10.x to 11.x
- Fixing breakage after a Preact major upgrade
- Checking what moved into `preact/compat`

## Hard rules

- Browsers: Chrome ≥ 71, Safari ≥ 12.1, Firefox ≥ 69, Edge ≥ 79 (polyfill older).
- TypeScript minimum: **5.1**.
- Distribution is **ESM only** (`.mjs`); drop `.module.js` / CJS / UMD dist imports.
- Ecosystem floors (from 11.1.0+): `@preact/signals` ≥ 2.11.4, `preact-render-to-string` ≥ 6.8.2.
- **Refs forwarded by default** as props — no `forwardRef` needed in pure Preact; `ref` on a function component lands on the DOM you forward to.
- Numeric style `px` suffixing and `defaultProps` moved to **`preact/compat`** — in core, write `'500px'` and use default params.
- `render()` **third arg `replaceNode` removed** — use `preact-root-fragment` (`createRootFragment`).
- `Component.base` removed.
- `SuspenseList` removed from compat.
- Custom event naming: `onTabChange` → `"tabchange"`; `onionChange` → `"ionChange"`.
- `useEffect` cleanup on unmount is deferred until after paint (use `useLayoutEffect` for sync cleanup).
- `useRef` types require an initial value; prefer `useRef<HTMLInputElement>(null)`.
- HTML attribute types moved from `JSX.*` to `preact` exports (e.g. `ButtonHTMLAttributes`).

## Patterns

```jsx
import { createPortal } from 'preact' // portals in core now

// Styles without compat
<h1 style={{ height: '500px' }}>Hello</h1>

// Multi-root mount replacement for replaceNode
import { createRootFragment } from 'preact-root-fragment'
render(<App />, createRootFragment(root, widgetC))
```

## Repo notes

When adding Preact under `web/`, pin Preact 11+ and matching signals/SSR packages. Prefer pure Preact APIs over `preact/compat` unless a React library requires it.

## Deeper detail

Fetch the canonical docs URL for Hydration 2.0 details, compat React 19 APIs (`use`, `useEffectEvent`), and the options.vnode snippet to restore Preact 10 ref behavior.
