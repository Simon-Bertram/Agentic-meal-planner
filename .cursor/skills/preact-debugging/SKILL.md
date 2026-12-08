---
name: preact-debugging
description: Enable preact/debug, DevTools, and fix common Preact warnings (keys, refs, hooks, tables). Use when debugging Preact render errors or installing DevTools.
---

# Debugging Preact

Canonical docs: https://preactjs.com/guide/v11/debugging.md

## When to use

- Wiring Preact DevTools
- Interpreting Preact debug warnings/errors
- Stripping debug from production builds

## Hard rules

- Import **`preact/debug` before first render** (Vite Preact preset often does this in dev).
- Gate debug to development (e.g. Vite `import.meta.env.DEV` dynamic import + top-level await).
- Fix warnings — they usually indicate real DOM/VDOM mismatches.

### Common errors

| Symptom | Fix |
|--------|-----|
| `undefined` parent to `render()` | Ensure the container DOM node exists |
| `undefined` component to `createElement` | Fix default vs named import mismatch |
| JSX literal passed as JSX twice | Pass the element/variable, don’t wrap incorrectly |
| Improper table nesting | Follow HTML table structure (`tr` under `tbody`/`thead`/…) |
| Invalid `ref` | Use callback/`createRef`/`useRef` — not string refs |
| Invalid event handler | Pass a function (or `null`), not the result of calling one |
| Hook outside component | Move hooks into a function component/custom hook |
| Duplicate keys | Give dynamic children unique keys |

## Patterns

```js
if (import.meta.env.DEV) {
	await import('preact/debug')
}
```

## Repo notes

In Astro, enable Preact debug only for local island development; never ship `preact/debug` to production Worker bundles.

## Deeper detail

Fetch the canonical docs URL for Signals debug tools and deprecated `vnode.*` property renames.
