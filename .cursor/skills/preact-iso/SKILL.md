---
name: preact-iso
description: Isomorphic Preact routing with preact-iso — LocationProvider, Router, lazy routes, hydrate, and prerender. Use when adding client routing or prerendering a Preact SPA.
---

# preact-iso

Canonical docs: https://preactjs.com/guide/v11/preact-iso.md

## When to use

- Client-side routing in a Preact app
- Lazy/async routes with Suspense-friendly transitions
- Prerender/`hydrate` pairs with `@preact/preset-vite`

## Hard rules

- Wrap with `LocationProvider` (optional `scope`); use `Router` + route components or `<Route path component />`.
- `lazy(() => import(...))` for code-split routes; router keeps the old route until the new one resolves.
- `default` prop marks fallback/404 routes.
- Nested routers: parent paths end with `/*`; child sees the remainder.
- Hooks: `useLocation()` (url/path/query/route), `useRoute()` (params — only inside routes).
- `hydrate()` / `prerender()` helpers pair for isomorphic apps; non-Vite SSR may use `locationStub`.
- TS users often prefer `<Route path="..." component={Page} />` over putting `path` on page components.

## Patterns

```jsx
import {
	LocationProvider,
	ErrorBoundary,
	Router,
	Route,
	lazy
} from 'preact-iso'

const Profiles = lazy(() => import('./routes/profiles.js'))

function App() {
	return (
		<LocationProvider>
			<ErrorBoundary>
				<Router>
					<Home path="/" />
					<Route path="/profiles" component={Profiles} />
					<Route default component={NotFound} />
				</Router>
			</ErrorBoundary>
		</LocationProvider>
	)
}
```

## Repo notes

v1 is a **single Astro page + one island** — do **not** add `preact-iso` for the meal planner unless product scope expands to a multi-route Preact SPA.

## Deeper detail

Fetch the canonical docs URL for nested routing, path param syntax, and prerender `links` output.
