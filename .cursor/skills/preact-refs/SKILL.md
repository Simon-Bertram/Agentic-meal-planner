---
name: preact-refs
description: Preact refs with useRef, createRef, callback refs, and ref-as-prop forwarding. Use when accessing DOM nodes, timers, or imperative APIs in Preact.
---

# Preact Refs

Canonical docs: https://preactjs.com/guide/v11/refs.md

## When to use

- Focusing / measuring DOM nodes
- Storing interval IDs or mutable values without rerender
- Forwarding refs into child components (Preact 11)

## Hard rules

- Hooks: `useRef(initial)` — pass an initial value (types require it in v11).
- Classes: `createRef()` (starts as `null`).
- Read/write `ref.current`; changing it does **not** rerender — do not use refs for render output.
- Prefetch DOM after mount (`useEffect` / `componentDidMount`).
- Preact 11: **`ref` is a normal prop** — destructure `{ ref, ...props }` and pass to the DOM node; `forwardRef` usually unnecessary without React libs.
- With `preact/compat`, refs are **not** forwarded to class components (React parity).
- Callback refs may return a cleanup (10.23+). Unstable inline callbacks without cleanup run twice per update (`null` then node) — prefer `useRef`/`useCallback` for stability.

## Patterns

```jsx
import { useRef, useEffect } from 'preact/hooks'

function FancyInput({ ref, ...props }) {
	return <input ref={ref} class="fancy-input" {...props} />
}

function App() {
	const inputRef = useRef(null)
	return (
		<>
			<FancyInput ref={inputRef} />
			<button onClick={() => inputRef.current?.focus()}>Focus</button>
		</>
	)
}
```

## Repo notes

Use refs for Turnstile widgets, focus management, or controlled-input edge cases in the meal planner island — not for mirroring every field value.

## Deeper detail

Fetch the canonical docs URL for callback-ref cleanup examples and storing non-DOM values in refs.
