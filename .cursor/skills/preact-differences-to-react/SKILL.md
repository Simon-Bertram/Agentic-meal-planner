---
name: preact-differences-to-react
description: Preact vs React differences — events, class, SVG, styles, defaultProps, and compat. Use when porting React code or when React habits break in Preact.
---

# Differences to React

Canonical docs: https://preactjs.com/guide/v11/differences-to-react.md

## When to use

- Porting React components to Preact
- Debugging event/`class`/style surprises
- Deciding whether `preact/compat` is needed

## Hard rules

- No synthetic event system — uses native `addEventListener`.
- Events do **not** bubble through `document` Fragments the React way.
- Without compat: use **`onInput`** (not React’s `onChange`) for text inputs; use **`onDblClick`** (not `onDoubleClick`).
- Prefer **`class`** (also accepts `className`).
- SVG attributes as-written (`stroke-width`), not forced camelCase (compat normalizes).
- Without compat: numeric styles are **not** auto-suffixed with `px`.
- Without compat: **no `defaultProps`** — use default parameters.
- Custom events: uppercase after `on` → lowercased event name; lowercase after `on` → casing preserved.
- Enable debug with `import 'preact/debug'` (not a NODE_ENV strip like React).
- Class `render(props, state)` args are a Preact convenience.

## Patterns

```jsx
// Preact core
<input onInput={(e) => setName(e.currentTarget.value)} />
<div class="foo" style={{ height: '500px' }} />

function Greeting({ name = 'World' }) {
	return <h1>Hello, {name}!</h1>
}
```

```js
import 'preact/debug' // entry file, before first render
```

## Repo notes

Write **pure Preact** for `MealPlannerForm` and islands. Do not assume React APIs (`defaultProps`, auto-`px`, React `onChange` semantics) unless `preact/compat` is intentionally in play.

## Deeper detail

Fetch the canonical docs URL for version-compat notes, hyperscript/`h` vs `createElement`, and legacy context differences.
