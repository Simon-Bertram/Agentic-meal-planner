---
name: preact-root-fragment
description: Partial render/hydrate with preact-root-fragment createRootFragment — Preact 11 replacement for replaceNode. Use when mounting multiple Preact roots into one parent.
---

# preact-root-fragment

Canonical docs: https://preactjs.com/guide/v11/preact-root-fragment.md

## When to use

- Hydrating/rendering into a **subset** of a parent’s children
- Multiple independent Preact trees under one DOM parent
- Migrating Preact 10 `render(vnode, parent, replaceNode)` to Preact 11

## Hard rules

- Preact 11 removed `render`/`hydrate`’s third `replaceNode` argument.
- Use `createRootFragment(parent, child | children[])` and pass the result as the render parent.
- Supports **multiple root children** (Fragment/array roots) — better than old `replaceNode`.
- Works with Preact 10 and 11.
- Each fragment is treated as its own VDOM tree — safe for sibling widgets.

## Patterns

```jsx
import { render } from 'preact'
import { createRootFragment } from 'preact-root-fragment'

render(<A />, createRootFragment(sidebar, widgetA))
render(<B />, createRootFragment(sidebar, widgetB))

// Multi-root existing DOM nodes
const children = [].slice.call(document.body.children, -2)
render(<App />, createRootFragment(document.body, children))
```

## Repo notes

Astro islands already isolate roots. Use this only for bespoke partial hydration outside Astro’s `client:*` model.

## Deeper detail

Fetch the canonical docs URL for more multi-widget hydration scenarios.
