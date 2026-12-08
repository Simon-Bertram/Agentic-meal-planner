---
name: preact-custom-element
description: Wrap Preact components as Custom Elements with preact-custom-element register(). Use when publishing Preact UI as web components for cross-framework reuse.
---

# preact-custom-element

Canonical docs: https://preactjs.com/guide/v11/preact-custom-element.md

## When to use

- Exposing a Preact component as a Custom Element
- Design-system distribution across frameworks
- Observed attributes / shadow DOM slots

## Hard rules

- `register(Component, tagName, observedAttributes?, { shadow })`.
- Tag names **must include a hyphen**.
- Observed attributes: 3rd arg array, or `static observedAttributes` / infer from `propTypes`.
- Optional `static tagName` when calling `register(Component)` with no tag string.
- `{ shadow: true }` enables shadow DOM and named `<slot name>` → props mapping.
- Attributes from HTML become props on the Preact component.

## Patterns

```jsx
import register from 'preact-custom-element'

const Greeting = ({ name = 'World' }) => <p>Hello, {name}!</p>

register(Greeting, 'x-greeting', ['name'], { shadow: false })
```

```html
<x-greeting name="Billy Jo"></x-greeting>
```

## Repo notes

Not part of the Astro island v1 path. Prefer a Preact island component over wrapping the form as a custom element unless cross-framework embedding is explicitly required.

## Deeper detail

Fetch the canonical docs URL for shadow slot examples and PropTypes-based observed attributes.
