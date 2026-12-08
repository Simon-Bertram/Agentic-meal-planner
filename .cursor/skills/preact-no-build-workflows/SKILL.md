---
name: preact-no-build-workflows
description: Run Preact without a bundler using import maps, esm.sh, and HTM. Use when building CDN/no-build Preact demos or fixing duplicate Preact instances.
---

# Preact No-Build Workflows

Canonical docs: https://preactjs.com/guide/v11/no-build-workflows.md

## When to use

- Prototyping Preact in static HTML without Vite/Astro
- Import maps + CDN (esm.sh) setups
- HTM tagged templates instead of JSX

## Hard rules

- Prefer **import maps** over bare CDN URLs in every file.
- **One Preact instance** — for esm.sh use `?external=preact` on dependents (`htm/preact`, signals, React libs).
- HTM: `html\`...\`` with `<${Component} />` and `<//>` close syntax when needed.
- Import-map React aliasing points `react` / `react-dom` at `preact/compat` when needed.

## Patterns

```html
<script type="importmap">
{
	"imports": {
		"preact": "https://esm.sh/preact@11.2.0",
		"preact/": "https://esm.sh/preact@11.2.0/",
		"htm/preact": "https://esm.sh/htm@3.1.1/preact?external=preact"
	}
}
</script>
<script type="module">
	import { render } from 'preact'
	import { html } from 'htm/preact'
	render(html`<h1>Hello</h1>`, document.getElementById('app'))
</script>
```

## Repo notes

Production UI lives in **Astro + pnpm under `web/`**. Do not switch the app to a no-build CDN workflow; this skill is for demos or isolated experiments only.

## Deeper detail

Fetch the canonical docs URL for signals/hooks import-map recipes and MUI-style React alias maps.
