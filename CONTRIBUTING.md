# Contributing

Thanks for taking a look. This is primarily a learning project, but issues and
small pull requests are welcome.

## Setup

Requirements: **Node.js 26 LTS** (see `.nvmrc`) and npm (bundled with Node).

```bash
git clone https://github.com/AdityaKaz/project-grandline.git
cd project-grandline
npm ci
npm run dev
```

## Before you open a PR

```bash
npm run verify        # format check, lint, types, unit/component tests, build, size budgets
npm run test:e2e      # Playwright on Chromium / WebKit / Firefox (install browsers once: npx playwright install)
```

- Keep pull requests small and focused. Fill in the PR template.
- UI changes: check in a browser at 390 px and 1280 px, attach screenshots.
- Accessibility is part of done: labels, focus, keyboard, contrast and live
  regions matter.
- No new runtime dependency without a justification in the PR description.
- Keep all user-facing strings in `src/i18n/en.ts`.

## Commits and branches

- Branch from `main`, keep PRs short-lived.
- Use [Conventional Commits](https://www.conventionalcommits.org/):
  `feat: ...`, `fix: ...`, `docs: ...`, `test: ...`, `chore: ...`.
- `main` is protected: PR and green CI required, no force pushes.

## Data corrections

Once the game data is published, corrections will need a real source (manga
chapter, SBS, databook/Vivre Card page). Please do not submit data copied from
another fan site or AI-generated facts without a source.
