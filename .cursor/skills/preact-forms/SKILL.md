---
name: preact-forms
description: Preact forms — onInput, selects, FormData submit, and controlled vs uncontrolled inputs. Use when building Preact form UIs or fixing input control bugs.
---

# Preact Forms

Canonical docs: https://preactjs.com/guide/v11/forms.md

## When to use

- Text inputs, checkboxes, radios, selects
- Form submit handlers
- Controlled vs uncontrolled input behavior

## Hard rules

- Text fields: listen with **`onInput`** in Preact core (React’s `onChange` semantics differ without compat).
- Prefer **uncontrolled** inputs + **`onSubmit` + `FormData`** unless you must drive the value from state.
- Controlled inputs need a state update (rerender) for Preact to keep control; failed `setState` / equal values can desync the DOM — use a **ref** to reset the DOM value when rejecting input.
- Call `e.preventDefault()` on submit; `e.currentTarget.reset()` clears uncontrolled fields after success.
- Checkboxes/radios often use `onClick` in the official examples; selects commonly use `onChange`.

## Patterns

```jsx
import { useState } from 'preact/hooks'

function FullNameForm() {
	const [fullName, setFullName] = useState('')

	const onSubmit = (e) => {
		e.preventDefault()
		const data = new FormData(e.currentTarget)
		setFullName(`${data.get('firstName')} ${data.get('lastName')}`)
		e.currentTarget.reset()
	}

	return (
		<form onSubmit={onSubmit}>
			<label>First <input name="firstName" /></label>
			<label>Last <input name="lastName" /></label>
			<button>Submit</button>
			{fullName && <p>Hello {fullName}</p>}
		</form>
	)
}
```

```jsx
// Uncontrolled vs controlled
<input onInput={handler} />
<input value={myValue} onInput={handler} />
```

## Repo notes

`MealPlannerForm` should default to uncontrolled fields + FormData for the plan request body, with local state only for loading/error/Turnstile UX.

## Deeper detail

Fetch the canonical docs URL for limited-length controlled input + selection-restore examples.
