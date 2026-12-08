---
name: preact-hooks
description: Preact hooks from preact/hooks — useState, effects, refs, reducers, and custom hooks. Use when writing function components or stateful Preact logic.
---

# Preact Hooks

Canonical docs: https://preactjs.com/guide/v11/hooks.md

## When to use

- Function-component state, effects, memos, callbacks
- Extracting reusable custom hooks
- Choosing `preact/hooks` vs hooks only available via `preact/compat`

## Hard rules

- Import app hooks from **`preact/hooks`** (not React). Compat-only hooks stay in `preact/compat`.
- Hooks only inside function components or custom hooks — never at module top level.
- Dependency arrays: omit → always run; list values that the effect/callback closes over.
- Prefer functional updates (`setValue(v => v + 1)`) to avoid stale closures and extra callback churn.
- Preact 11 uses `Object.is` for hook equality (NaN-safe like React).
- `useEffect` cleanup on unmount runs after paint; use `useLayoutEffect` when cleanup must run before paint.
- Do not put rendering logic in refs; keep refs for DOM/timers/previous values.

## Patterns

```jsx
import { useState, useCallback, useEffect } from 'preact/hooks'

function useCounter(initial = 0) {
	const [value, setValue] = useState(initial)
	const increment = useCallback(() => {
		setValue((v) => v + 1)
	}, [])
	return { value, increment }
}
```

```jsx
useEffect(() => {
	const id = setInterval(() => setTime(Date.now()), 1000)
	return () => clearInterval(id)
}, [])
```

## Repo notes

Default to hooks for the Astro island UI. Reach for signals only when fine-grained updates beat local `useState`/`useContext` (see `preact-signals`).

## Deeper detail

Fetch the canonical docs URL for the full hook catalog, `useId`, `useErrorBoundary`, and compat-specific hooks.
