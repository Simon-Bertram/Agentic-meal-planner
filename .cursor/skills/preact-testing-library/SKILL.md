---
name: preact-testing-library
description: Test Preact components with @testing-library/preact, Vitest/Jest jsdom, and renderHook. Use when writing or fixing Preact component tests.
---

# Preact Testing Library

Canonical docs: https://preactjs.com/guide/v11/preact-testing-library.md

## When to use

- Unit/integration tests for Preact components or hooks
- Configuring Vitest/Jest + jsdom for Preact 11 ESM

## Hard rules

- Install `@testing-library/preact`; requires a **DOM** (`jsdom`).
- Prefer **Vitest** for Preact ESM; with Jest, transform `.mjs` and do not ignore `preact` in `transformIgnorePatterns`.
- Query like a user: `getByRole` / text; use `data-testid` only when roles/text are unstable.
- Wrap async UI assertions in `waitFor` or `findBy*`.
- Update hooks via `act()` when using `renderHook`.
- Wrap a custom `render` helper when tests need shared Providers.

## Patterns

```jsx
import { render, fireEvent, screen, waitFor } from '@testing-library/preact'

test('increments', async () => {
	render(<Counter initialCount={5} />)
	fireEvent.click(screen.getByText('Increment'))
	await waitFor(() => {
		expect(screen.getByText('Current value: 6')).toBeInTheDocument()
	})
})
```

```js
// vitest / vite.config
test: {
	environment: 'jsdom',
	globals: true,
	setupFiles: ['@testing-library/jest-dom/vitest']
}
```

## Repo notes

When `web/` gains tests, use **pnpm** + Vitest aligned with Astro/Vite. Prefer testing the island’s user-visible behavior over implementation details.

## Deeper detail

Fetch the canonical docs URL for Jest Babel config, provider wrappers, and `debug()` output.
