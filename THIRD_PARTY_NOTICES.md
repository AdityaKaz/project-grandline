# Third-party notices

GrandLineDLE's original code is MIT-licensed (see `LICENSE`). This file lists
third-party packages and assets that are shipped to users, with their licences.
Full licence texts are available in each package's `node_modules/<name>/LICENSE`.

## Runtime dependencies (shipped in the client bundle)

| Package | Licence | Project |
|---|---|---|
| React, React DOM | MIT | https://github.com/facebook/react |
| React Router | MIT | https://github.com/remix-run/react-router |
| Zod | MIT | https://github.com/colinhacks/zod |
| Fuse.js | Apache-2.0 | https://github.com/krisk/Fuse |
| Lucide (if added later) | ISC | https://lucide.dev |

## Fonts (self-hosted via Fontsource)

| Font | Licence | Author |
|---|---|---|
| Pirata One | SIL Open Font License 1.1 | Rodrigo Fuenzalida |
| Cinzel | SIL Open Font License 1.1 | Natanael Gama |
| Inter | SIL Open Font License 1.1 | Rasmus Andersson |

Font files are bundled from `@fontsource/*` packages.

## Service / data notes

- **Cloudflare Web Analytics** (when enabled): cookieless traffic statistics
  loaded from `static.cloudflareinsights.com`, subject to Cloudflare's terms.
  Cloudflare Web Analytics does not use cookies.
- **Character data**: facts are compiled and verified by hand from the One
  Piece manga, SBS, databooks and Vivre Cards. The One Piece Wiki is used as a
  finding aid and reference pointer. The One Piece Wiki's text is generally
  CC BY-SA; we do not copy its prose.
- **Character portraits** (official artwork, when included): © Eiichiro Oda,
  Shueisha, Toei Animation and respective rights holders. Used without a
  licence for identification in an unofficial, non-commercial fan project; see
  `LICENSE` and the site's contact page for takedown requests.

## Development-only tools (not shipped)

ESLint (MIT), Prettier (MIT), TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT),
Playwright (Apache-2.0), axe-core (MPL-2.0), Tailwind CSS (MIT), Wrangler
(MIT/Apache-2.0), Lighthouse CI (Apache-2.0), size-limit (MIT), tsx (MIT).
