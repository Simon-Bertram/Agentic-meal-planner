---
name: preact-typescript
description: Type Preact with TypeScript — JSX settings, props, events, refs, context, and react compat paths. Use when configuring or typing Preact TSX components.
---

# Preact TypeScript

Canonical docs: https://preactjs.com/guide/v11/typescript.md

## When to use

- Configuring `tsconfig` JSX for Preact
- Typing props, children, events, refs, context, hooks
- Aliasing React types to `preact/compat`

## Hard rules

- Prefer automatic JSX: `"jsx": "react-jsx"`, `"jsxImportSource": "preact"`.
- Classic: `"jsx": "react"`, `jsxFactory: "h"`, `jsxFragmentFactory: "Fragment"`.
- With Babel handling JSX: `"jsx": "preserve"` plus factory settings for types.
- Type function props with an interface; use default params for defaults (not `defaultProps` in core).
- Children: `ComponentChildren` from `preact` (or `FunctionComponent` which includes children).
- Inherit DOM props via `InputHTMLAttributes` / `ButtonHTMLAttributes` from **`preact`** (v11 moved these off the wide `JSX` namespace).
- Events: `TargetedMouseEvent<HTMLButtonElement>` etc., or rely on inference for inline handlers.
- `useRef<HTMLInputElement>(null)` — initial value required in types.
- Compat projects: `paths` map `react` / `react-dom` → `preact/compat`, often with `skipLibCheck: true`.
- Augment custom elements via `preact.JSX.IntrinsicElements` module augmentation.

## Patterns

```json
{
	"compilerOptions": {
		"jsx": "react-jsx",
		"jsxImportSource": "preact"
	}
}
```

```tsx
import type { ComponentChildren, TargetedMouseEvent } from 'preact'

interface CardProps {
	title: string
	children: ComponentChildren
}

function Card({ title, children }: CardProps) {
	return (
		<div class="card">
			<h1>{title}</h1>
			{children}
		</div>
	)
}
```

## Repo notes

Type the `MealPlannerForm` island with Preact types and Zod-validated API payloads — do not introduce `@types/react` unless intentionally using compat aliases.

## Deeper detail

Fetch the canonical docs URL for `useReducer` typing and IntrinsicElements augmentation examples.
