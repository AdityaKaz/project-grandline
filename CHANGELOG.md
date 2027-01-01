# Changelog

All notable changes to this project are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- M2 data tooling: controlled vocabularies (`data-src/`), shared Zod schemas,
  snapshot resolution in `src/game/snapshot.ts`, `validate:data` and
  `build-data` scripts, per-range JSON generator with a gzip size budget, and
  unit/data tests with a corrupted-fixture check.
- M1 foundation: Vite 8 + React 19 + TypeScript (strict) + Tailwind CSS 4
  scaffold, design tokens, parked home page and 404 page (English copy in
  `src/i18n/en.ts`, WCAG 2.2 AA patterns).
- Quality tooling: ESLint 10, Prettier 3, Vitest 5 + Testing Library,
  Playwright + axe, size-limit, Lighthouse CI, Wrangler config and security
  headers (`public/_headers`).
- GitHub Actions: CI (verify, Playwright + axe, Lighthouse on `main`,
  dependency review), CodeQL, and tag-gated production deploy with a staging
  Worker deployed from `main`.
- Repository health files: `SECURITY.md`, `CONTRIBUTING.md`,
  `THIRD_PARTY_NOTICES.md`, PR template, Dependabot config and `.env.example`.
- Architecture decision record: `docs/adr/0001-toolchain-and-linting.md`.

[Unreleased]: https://github.com/AdityaKaz/project-grandline/commits/main
