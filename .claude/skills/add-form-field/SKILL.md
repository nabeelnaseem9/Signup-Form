---
name: add-form-field
description: Step-by-step guide for adding, changing or removing a field on the signup form in this repo (e.g. phone number, username, date of birth, country, a newsletter checkbox), including its validation rule, UI, styles and tests. Use this whenever the user asks to add an input or checkbox to the form, change what a field accepts, or make a field required or optional, even if they don't say "field".
---

# Add a field to the signup form

The form is split into layers (see `CLAUDE.md`), and a field touches every one of them. Working
through them in this order keeps the build and tests green at each step and means nothing gets
forgotten.

## 1. Model and validation: `src/lib/validate.ts`

1. Add the field to `SignupValues` with its type (`string` for text inputs, `boolean` for
   checkboxes).
2. Add it to `FIELD_ORDER` at the position it will appear in the form. Submit uses this order to
   focus the first invalid field, so a wrong position sends focus to the wrong place.
3. Write a `validateX(value)` function that returns `''` when valid and a short, user-facing
   message otherwise. Keep it pure: no React and no DOM, so it can be unit-tested and reused.
4. Add a `case` for it in `validateField`. TypeScript's exhaustive `switch` errors if you forget.
5. If a limit could change (lengths, ranges), put it in `src/config.ts` rather than hard-coding it.

## 2. Tests for the rule: `src/lib/validate.test.ts`

Add a `describe` block covering: empty input, each way the value can be invalid (one `it` per
message), and at least one valid value. Update the shared `valid` fixture so `validateSignup`
still returns `{}` for it.

## 3. Component: `src/components/SignupForm.tsx`

1. Add the initial value to `INITIAL_VALUES`.
2. Render the field in its own `<div className="field">`, following the existing fields:
   - text-style inputs: `<label htmlFor={fieldId('x')}>` plus `<input {...inputProps('x')} />`
     with the right `type` and `autoComplete`
   - checkboxes: copy the `terms` markup, wiring `checked`, `aria-invalid` and `aria-describedby`
3. Render `{fieldError('x')}` directly under the input.
4. If the field needs a hint, give it an id and add it to `aria-describedby`, as the password
   field does.

`handleChange`, `handleBlur`, `handleSubmit` and `handleReset` work from the field's `name`, so
they normally need no changes. Check them only if the field depends on another one, the way
confirm password depends on password.

## 4. Styles: `src/styles/form.css`

Existing classes usually cover a new field. If you add CSS, keep every rule under `.signup-card`
and prefix any new variables with `--signup-`, so styles don't leak into a host page.

## 5. Component tests: `src/components/SignupForm.test.tsx`

- Update the `setup()` helper to return the new field (query with `getByLabelText` or
  `getByRole`).
- Fill in the new field in every test that submits a valid form, or those tests will start
  failing on the new required field.
- Add a test that the field's error shows after leaving it empty or invalid.

## 6. Docs and checks

1. Update **Current form rules** in `CLAUDE.md` with the new field's rule.
2. Run `npm run typecheck` and `npm test`. Both must pass before committing.
3. If the dev server is running, check the field in the browser: the label, the error after
   leaving the field, and that submit focuses it when it's the first invalid field.

## Removing or changing a field

Removing one is the same list in reverse: delete it from `SignupValues`, `FIELD_ORDER`,
`validateField`, `INITIAL_VALUES`, the markup, the tests and `CLAUDE.md`. To change what a field
accepts, change its validator and tests first, then the hint text in the component, so the
message the user sees matches the rule.
