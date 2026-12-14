# CLAUDE.md

Guidance for working in this repository.

## Project

A React + TypeScript signup form, built with Vite and tested with Vitest and Testing Library.
It is expected to grow, so keep logic, UI, styles and config in their own layers (see Structure).

## Requirements

- Node.js 20 or newer (developed on Node 22). On older Node, Vite, Vitest and `tsc` fail at startup
  with `SyntaxError: Unexpected string`. Check `node --version` before debugging anything else.

## Commands

```
npm install          # install dependencies
npm run dev          # dev server on http://localhost:5173 (strict port)
npm test             # run all tests once
npm run test:watch   # tests in watch mode
npm run typecheck    # tsc, no emit
npm run build        # typecheck + production build into dist/
```

Run `npm run typecheck` and `npm test` before every commit. Both must pass.

## Structure

```
src/
  components/   React components, each with a colocated *.test.tsx
  lib/          Pure logic (no React, no DOM), each with a colocated *.test.ts
  styles/       CSS, imported by the component that uses it
  test/setup.ts Vitest setup (jest-dom matchers, cleanup after each test)
  config.ts     App settings and env-driven values
  main.tsx      Entry point; mounts the app into #root in index.html
```

## Conventions

- **Validation lives in `src/lib/validate.ts`**, not in components. Each validator is a pure function
  that returns an empty string when valid and a user-facing message otherwise. `validateSignup`
  returns only the fields that have errors, so `{}` means valid. Add a test for every new rule.
- **Components stay presentational where possible.** `SignupForm` takes an optional `onSubmit`
  prop so callers and tests can supply their own submit logic; the default posts to
  `config.signupEndpoint`, or simulates a request when it is empty.
- **Config and env vars** go in `src/config.ts`. Env vars must start with `VITE_` and be typed in
  `src/vite-env.d.ts`. Put local values in `.env.local`, which is git-ignored.
- **Styles are scoped**: every rule in `form.css` sits under `.signup-card`, and CSS variables are
  prefixed `--signup-`, so the component doesn't leak styles into a host page. Follow the same
  pattern for new components.
- **Accessibility**: every input has a `<label>`, errors are linked through `aria-describedby` and
  flagged with `aria-invalid`, and on a failed submit focus moves to the first invalid field.
- **Tests** query by label text or role (`getByLabelText`, `getByRole`), not by class or id, and
  drive the UI with `@testing-library/user-event`.

## Current form rules

- Email: required, must look like `name@domain.tld`; trimmed before submit.
- Password: at least 8 characters (`config.passwordMinLength`), with at least one capital letter,
  one number and one special character.
- Confirm password: must match the password.
- Terms checkbox: must be ticked.

## Gotchas

- Keep source files UTF-8. Don't rewrite files with Windows PowerShell 5.1
  `Get-Content`/`Set-Content` without `-Encoding utf8`: it reads UTF-8 as ANSI and corrupts
  non-ASCII characters such as `…`.
- `dist/`, `node_modules/`, `.claude/launch.json` and `.claude/settings.local.json` are
  git-ignored. Shared Claude files, such as agents in `.claude/agents/`, are committed.

## Agents

- `code-reviewer` (`.claude/agents/code-reviewer.md`): read-only review for bugs and
  readability against these conventions. Use it before committing.

## Skills

- `add-form-field` (`.claude/skills/add-form-field/SKILL.md`): the checklist for adding, changing
  or removing a form field across validation, component, styles, tests and these docs.

## Git

- Remote: `origin` → https://github.com/nabeelnaseem9/Signup-Form, default branch `main`.
