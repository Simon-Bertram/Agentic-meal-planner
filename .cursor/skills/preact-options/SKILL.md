---
name: preact-options
description: Preact options hooks for plugins — vnode, diffed, unmount, event, and render scheduling. Use when writing Preact tooling, libraries, or advanced instrumentation.
---

# Preact Option Hooks

Canonical docs: https://preactjs.com/guide/v11/options.md

## When to use

- Building Preact plugins, DevTools bridges, or test instrumentation
- Intercepting vnode creation, events, or render scheduling

## Hard rules

- Import `options` from `preact` and **chain** previous hooks — never clobber without calling the old handler with the same args.
- Intended for **tooling/library authors**, not normal app UI.
- Semver applies, but deprecation policy is weaker — internals (`VNode` shape) can change on majors.
- Common hooks: `vnode`, `unmount`, `diffed`, `event` (return value replaces the event arg), `requestAnimationFrame`, `debounceRendering` (default `queueMicrotask`), `useDebugValue`.
- Aside from `options.event`, hooks generally have no meaningful return value to propagate.

## Patterns

```js
import { options } from 'preact'

const oldVNode = options.vnode
options.vnode = (vnode) => {
	// inspect / adjust vnode
	if (oldVNode) oldVNode(vnode)
}
```

## Repo notes

Do not use option hooks for meal-planner product features. Prefer components/hooks/signals. Only touch `options` for deliberate debug/compat shims.

## Deeper detail

Fetch the canonical docs URL for the full hook signature list.
