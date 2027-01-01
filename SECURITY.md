# Security policy

GrandLineDLE is a free, non-commercial, unofficial fan project. It has no user
accounts, collects no personal data, and serves a static site with one optional
Cloudflare Worker API for anonymous daily statistics.

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

- Preferred: use GitHub's **private vulnerability reporting** on this
  repository (Security tab -> Report a vulnerability).
- Or email the project contact address listed on the live site's `/contact`
  page once the site is published.

Include the URL, a short description, steps to reproduce and the impact you
think it has. We aim to acknowledge reports within **72 hours** and to fix
confirmed high-impact issues as quickly as possible.

## Scope

In scope:

- the web application and its Cloudflare Worker API in this repository;
- exposed secrets or credentials;
- dependency/supply-chain issues in shipped code;
- content injection, clickjacking, CSP/header weaknesses, or abuse of the
  stats endpoint.

Out of scope:

- vulnerabilities that require access to the maintainer's personal accounts or
  device;
- missing features, game-design feedback, or One Piece data corrections (use
  the feedback form or a regular issue once the site is live);
- automated scanner output without a concrete, reproducible impact.

## Safe harbour

We will not pursue legal action against researchers who act in good faith,
avoid privacy violations, avoid destroying data or disrupting service, and give
us reasonable time to fix an issue before publishing details.

## Supported versions

Only the latest deployed version of the site is supported. There are no
maintained release branches.
