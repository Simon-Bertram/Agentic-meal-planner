---
name: preact-signals
description: Fine-grained Preact state with @preact/signals — signal, computed, effect, and JSX integration. Use when optimizing reactive UI state beyond local hooks.
---

# Preact Signals

Canonical docs: https://preactjs.com/guide/v11/signals.md

## When to use

- Shared or high-churn UI state that should skip broad re-renders
- Computed derived state / effects outside React-style reducers
- Wiring signals into Preact JSX

## Hard rules

- Install/use **`@preact/signals`** for Preact (not `@preact/signals-react` unless on compat).
- A signal is a stable object; mutate via **`.value`**. Assignment equal to current value is a no-op.
- Reading `.value` in a component subscribes that component; passing the signal object itself does not.
- In Preact JSX you can often render the signal object directly (`{count}`) and let Preact unwrap it.
- Update immutable structures by assigning a **new** `.value` (e.g. new array), not by mutating in place and expecting updates.
- For Preact 11, keep `@preact/signals` ≥ **2.11.4**.
- Prefer hooks/context first for simple island forms; add signals when profiling or shared reactive state justifies it.

## Patterns

```jsx
import { signal, computed, effect } from '@preact/signals'

const count = signal(0)
const double = computed(() => count.value * 2)

function Counter() {
	return (
		<div>
			<p>{count} / {double}</p>
			<button onClick={() => count.value++}>+</button>
		</div>
	)
}
```

```js
// Batched / observed updates — see docs for batch() and effect() cleanup
effect(() => {
	console.log(count.value)
})
```

## Repo notes

`MealPlannerForm` can stay on hooks + FormData. Introduce signals only if multiple island pieces need shared reactive state without prop drilling, or render cost demands it.

## Deeper detail

Fetch the canonical docs URL for `batch`, `useSignal`, `useComputed`, `useSignalEffect`, and Signal debugging tools.
