# ADR 0001 — Toolchain and linting for M1

- Status: Accepted
- Date: 2027-01-01

## Context

GrandLineDLE is a solo, $0-budget, static React game served from Cloudflare
Workers Static Assets. The M1 foundation needs a current, mutually compatible
toolchain with exact pins, no forced peer dependencies, and an accessibility
gate that works with ESLint 10.

The chosen stack was verified in a throwaway folder on 2026-12-31 and
2027-01-01: `tsc --version` reported 7.1.2 and `eslint --version` reported
10.17.0; typecheck, lint and a Vite build passed; a deliberate `any` and an
unhandled floating promise produced the two expected type-aware lint errors.

## Decision — pinned versions

Exact versions are pinned in `package.json` and locked in `package-lock.json`.

| Area | Packages |
|---|---|
| Runtime | Node 26.15.1 LTS (`.nvmrc`: `26`), npm 11.21.3 |
| Compiler | `@typescript/native` aliased to `typescript@7.1.2` (runs `tsc`) + `typescript` aliased to `@typescript/typescript6@6.0.2` (used only by ESLint) |
| Lint/format | `eslint@10.17.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.79.0`, `eslint-plugin-react-hooks@7.1.1`, `eslint-plugin-react-refresh@0.5.8`, `eslint-config-prettier@10.3.0`, `globals@17.15.1`, `prettier@3.10.3` |
| App | `vite@8.4.6`, `@vitejs/plugin-react@6.4.0`, `react@19.3.1`, `react-dom@19.3.1`, `react-router-dom@7.18.8`, `tailwindcss@4.3.5`, `@tailwindcss/vite@4.3.5`, `zod@4.6.7`, `fuse.js@7.5.0`, `@fontsource/cinzel@6.0.1`, `@fontsource/inter@6.0.2`, `@fontsource/pirata-one@6.0.0` |
| Tests | `vitest@5.1.2`, `@vitest/coverage-v8@5.1.2`, `jsdom@31.3.0`, `@testing-library/react@16.3.3`, `@testing-library/jest-dom@8.0.0`, `@testing-library/user-event@14.6.15`, `@playwright/test@1.66.1`, `@axe-core/playwright@4.14.1` |
| Platform / quality | `wrangler@4.177.0`, `size-limit@14.3.0`, `@size-limit/file@14.3.0`, `@lhci/cli@0.18.0`, `tsx@4.23.18`, `@types/node@26.6.12`, `@types/react@19.3.4`, `@types/react-dom@19.3.0` |

## Alternatives considered and why rejected

- **TypeScript 7.1.2 alone** — `typescript-eslint@8.79.0` requires
  `typescript >=4.8.4 <6.1.0` and uses the classic TypeScript compiler API,
  which the TypeScript 7 native package does not expose. Forcing the peer range
  with `--legacy-peer-deps` was ruled unsafe.
- **TypeScript 6 only** — works with `typescript-eslint`, but misses the new
  fast TypeScript 7 compiler. Both are installed side by side instead: `tsc`
  uses the 7.1.2 compiler and ESLint resolves the `typescript` package to the
  6.0.2 compatibility alias. The experimental backend for `typescript-eslint`
  is not enabled.
- **ESLint 9 + `eslint-plugin-jsx-a11y`** — ESLint 9 is end-of-life and the
  official jsx-a11y plugin does not support ESLint 10. **`eslint-plugin-jsx-a11y-x`**
  is a 0.x community fork and was rejected as too young for a long-lived
  project.
- **Biome / oxlint** — viable fast linters, but type-aware linting and the React
  Hooks/Refresh ecosystem are the established path here.
- **Husky / lint-staged / commitlint** — dropped for now as solo-developer
  overhead; local `npm run verify` and CI are the gate. Conventional Commit
  messages are still expected by convention.
- **Lighthouse CI as a required check on every PR** — too slow and flaky for
  every small change; it runs on `main` and can be run locally before a release.
- **Playwright MCP** — not used; the Playwright CLI is the test runner, which
  avoids loading a large MCP tool schema into every agent session.

## Consequences

- Two TypeScript entries stay in `devDependencies` until `typescript-eslint`
  supports TypeScript 7 alone. Upgrade path: bump the aliases when the peer
  range allows it.
- Accessibility is verified by runtime axe scans in Playwright, Lighthouse CI
  (accessibility 100) and the manual accessibility checklist — not by static
  JSX lint rules.
- `npm run verify` is the single local gate: format check, lint, typecheck,
  unit/component tests, build and bundle-size budgets.
- Dependabot proposes weekly grouped updates. Major upgrades need a manual PR
  with migration notes and a changelog entry.
