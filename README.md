# GrandLineDLE (working name)

An unofficial, free, ad-free One Piece character-guessing game: a Wordle-style
**Daily Challenge** and an endless **Unlimited** mode — no cap on guesses or
rounds, with story ranges that respect how far you have read or watched.

> **Status: M1 foundation — parked page deployed.** The repo, toolchain, tests,
> CI and Cloudflare deploy pipeline are in place. The live site currently shows
> a "setting sail soon" page while the game is built.

- Production: <https://grandlinedle.adityakaz.workers.dev>
- Staging: <https://grandlinedle-staging.adityakaz.workers.dev> (auto-deployed from `main`)

## What is planned

- **Daily Challenge** — one shared character per UTC day, per story range and
  difficulty.
- **Unlimited** — endless random characters from the range you have reached.
- **Nine story ranges** — ranges 1–8 are anime-complete through Egghead; range 9
  (Elbaph & Beyond) is manga-current.
- **Standard and Full roster difficulties** — a curated recognisable pool, or
  the full verified cast including supporting and deep-cut names.
- **Spoiler-safe archive** — play missed dailies without being shown answers.
- **Accessible, mobile-first interface** — keyboard friendly, colour-blind safe,
  reduced-motion aware.
- **$0 to run** — static site on Cloudflare Workers Static Assets, with an
  optional small Worker API for anonymous daily stats later.

## Quickstart

Requires **Node.js 26 LTS** (see `.nvmrc`) and npm.

```bash
npm ci
npm run dev            # local dev server at http://localhost:5173
npm run verify         # format:check -> lint -> typecheck -> test -> validate:data -> build -> size
npm run test:e2e       # Playwright + axe (first run: npx playwright install chromium)
```

## Scripts

| Script | What it does |
|---|---|
| `dev` / `preview` | Vite dev server / preview the production build |
| `build` | Type-check and build the static site to `dist/` |
| `verify` | The single local gate — mirrors CI's `verify` job |
| `test` / `test:coverage` | Vitest unit & component tests / coverage |
| `test:e2e` | Playwright end-to-end + axe accessibility checks |
| `validate:data` | Validates source YAML data and editorial invariants |
| `build-data` | Generates compact per-range JSON in `public/data/` (also runs in `build`) |
| `lint` / `format` | ESLint 10 / Prettier 3 |
| `size` | Bundle-size budgets (`size-limit`) |
| `lighthouse` | Lighthouse CI assertions (`.lighthouserc.json`) |

## Tech

Vite 8 · React 19 · TypeScript 7 compiler (with a TypeScript 6 compatibility
alias for ESLint) · Tailwind CSS 4 · React Router 7 · Zod 4 · Fuse.js · Vitest 5 ·
Testing Library · Playwright + axe · ESLint 10 · Prettier 3 · Cloudflare Workers
Static Assets (plus an optional Worker/D1 for daily stats later).

See [`docs/adr/0001-toolchain-and-linting.md`](docs/adr/0001-toolchain-and-linting.md)
for the toolchain decisions and pinned versions.

## Repo health

- [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`SECURITY.md`](SECURITY.md)
- [`CHANGELOG.md`](CHANGELOG.md) · [`LICENSE`](LICENSE) · [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)

## Ground rules (quick version)

- **$0 budget.** Static site on Cloudflare (free, unlimited static requests),
  tiny free Worker + D1 only for the "percentile among today's solvers" counter.
- **No accounts, no ads, no donations, no personal data.**
- **Fan project.** Official character art is used without a licence, with
  disclaimers, a takedown contact, and a one-switch fallback to text badges.
  We are not affiliated with Eiichiro Oda, Shueisha or Toei Animation.
- **Mobile first**, keyboard accessible, colour-blind safe, reduced-motion aware.
- **All UI text lives in one strings file** so translations can be added later.
- **Data is checked by hand.** Facts are stored per story range so nothing leaks
  from the future into an earlier range.
- **Security headers** are defined in `public/_headers`; never add a runtime
  third-party script (Cloudflare Web Analytics beacon only, when enabled).

## Disclaimer

This is an unofficial, non-commercial fan project. It is not affiliated with,
sponsored by, or endorsed by Eiichiro Oda, Shueisha, or Toei Animation.
One Piece and its characters are the property of their respective rights
holders. If you are a rights holder and have a concern about any content,
please use the contact details that will be published on the live site.

## Licence

Our original source code is licensed under the MIT Licence — see
[`LICENSE`](LICENSE). That licence does **not** cover One Piece or its
characters, names, artwork, logos or related intellectual property.
