# GrandLineDLE (working name)

An unofficial, free, ad-free One Piece character-guessing game: a Wordle-style
**Daily Challenge** and an endless **Unlimited** mode — no cap on guesses or
rounds, with story ranges that respect how far you have read or watched.

> **Status: in development.** The first playable version is being built in
> small, reviewed steps. This README will grow with setup and usage
> instructions as the project takes shape.

## What is planned

- **Daily Challenge** — one shared character per UTC day, per story range and
  difficulty.
- **Unlimited** — endless random characters from the range you have reached.
- **Nine story ranges** — ranges 1–8 are anime-complete through Egghead;
  range 9 (Elbaph & Beyond) is manga-current.
- **Standard and Full roster difficulties** — a curated recognisable pool, or
  the full verified cast including supporting and deep-cut names.
- **Spoiler-safe archive** — play missed dailies without being shown answers.
- **Accessible, mobile-first interface** — keyboard friendly, colour-blind safe,
  reduced-motion aware.
- **$0 to run** — static site on Cloudflare Workers Static Assets, with an
  optional small Worker API for anonymous daily stats later.

## Tech (being added step by step)

Vite · React · TypeScript · Tailwind CSS · Vitest · Playwright · ESLint ·
Prettier · Cloudflare Workers.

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
