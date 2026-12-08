---
name: preact-components
description: Preact function and class components, lifecycle, Fragments, and error boundaries. Use when building or refactoring Preact components or lifecycles.
---

# Preact Components

Canonical docs: https://preactjs.com/guide/v11/components.md

## When to use

- Authoring function or class components
- Choosing lifecycle methods vs hooks
- Fragments, lists/keys, or error boundaries

## Hard rules

- Function components: uppercase name, receive `props`; prefer hooks for state.
- Class components: extend `Component`; use lifecycle table carefully — prefer modern hooks APIs for new code.
- Deprecated: `componentWillMount`, `componentWillReceiveProps`, `componentWillUpdate` — avoid in new code.
- Error boundaries: `getDerivedStateFromError` and/or `componentDidCatch` — they do **not** catch event-handler or async (`fetch`) errors.
- Fragments: `<>...</>` or `<Fragment>`; keyed fragments need explicit `<Fragment key={...}>` (shorthand cannot take `key`).
- Arrays of children need stable unique `key`s.

## Patterns

```jsx
function MyComponent(props) {
	return <div>My name is {props.name}.</div>
}
```

```jsx
class ErrorBoundary extends Component {
	state = { errored: false }
	static getDerivedStateFromError() {
		return { errored: true }
	}
	componentDidCatch(error, errorInfo) {
		errorReportingService(error, errorInfo)
	}
	render(props, state) {
		if (state.errored) return <p>Something went badly wrong</p>
		return props.children
	}
}
```

## Repo notes

Prefer **function components + hooks** for `MealPlannerForm` and other islands. Use class components only when an error boundary or library requires them.

## Deeper detail

Fetch the canonical docs URL for the full lifecycle order diagram and mounting/update sequences.
