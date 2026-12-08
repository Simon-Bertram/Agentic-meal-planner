---
name: preact-web-components
description: Use Custom Elements inside Preact — properties, refs, and custom event naming. Use when rendering or integrating web components in Preact JSX.
---

# Web Components in Preact

Canonical docs: https://preactjs.com/guide/v11/web-components.md

## When to use

- Rendering registered custom elements from Preact
- Passing complex properties or listening to custom events
- Calling instance methods via refs

## Hard rules

- Render by tag name (`<x-foo />`) after `customElements.define`.
- Preact picks attribute vs property by detecting setters — use the **exact** property name casing.
- Complex objects work as props on the client; SSR may not serialize them until hydration.
- Instance methods: `ref` + `ref.current.method()`.
- Custom events from `on*` props:
  - `onTabChange` → listens for `"tabchange"`
  - `onionChange` → listens for `"ionChange"`
- CamelCase events that start with an uppercase letter may need `addEventListener` via a ref.

## Patterns

```jsx
function Foo() {
	const ref = useRef(null)
	useEffect(() => {
		ref.current?.doSomething()
	}, [])
	return (
		<context-menu
			ref={ref}
			position={{ x: 10, y: 20 }}
			onTabChange={() => {}}
		/>
	)
}
```

## Repo notes

v1 meal planner does not require custom elements. Use this skill only if integrating a CE-based widget (e.g. third-party) into the island.

## Deeper detail

Fetch the canonical docs URL for more property/attribute detection examples.
