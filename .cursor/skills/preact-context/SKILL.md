---
name: preact-context
description: Preact createContext, Provider, useContext, and Consumer for avoiding prop drilling. Use when sharing theme, auth, or app state across Preact trees.
---

# Preact Context

Canonical docs: https://preactjs.com/guide/v11/context.md

## When to use

- Passing values deep without prop drilling
- Theme / locale / form-wide shared state
- Prefer modern `createContext` over legacy context

## Hard rules

- Create with `createContext(defaultValue)` — default applies only when **no** Provider is above.
- Provide via `<Ctx.Provider value={...}>`; nearest Provider wins.
- Consume with `useContext(Ctx)` (preferred), `static contextType`, or `<Ctx.Consumer>`.
- To update context, put state in the provider parent and pass `{ value, setValue }` (or similar) in `value`.
- Avoid **legacy** `getChildContext` — known issues with `shouldComponentUpdate` skipping updates (UI tearing).

## Patterns

```jsx
import { createContext } from 'preact'
import { useContext, useState } from 'preact/hooks'

const ThemePrimary = createContext(null)

function App() {
	const [theme, setTheme] = useState('#673ab8')
	return (
		<ThemePrimary.Provider value={{ theme, setTheme }}>
			<ThemedButton />
		</ThemePrimary.Provider>
	)
}

function ThemedButton() {
	const { theme } = useContext(ThemePrimary)
	return <button style={{ background: theme }}>Themed</button>
}
```

## Repo notes

A single `MealPlannerForm` island often needs no context. Add context only if child components under the island need shared client state without prop drilling.

## Deeper detail

Fetch the canonical docs URL for Consumer/class `contextType` examples and legacy API details.
