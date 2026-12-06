# Decisions

These are short ADRs. Don't reopen one without asking.

## 001 — Angular 22, zoneless, signals-first
Resources, Signal Forms and `debounced()` are stable in 22, and OnPush is the default. RxJS stays only where no signal API exists (interceptors, throttle). The README maps each RxJS item in the rubric to its signal equivalent.

## 002 — Signal Forms instead of Reactive Forms
This deviates from the letter of the assignment, which says Reactive Forms. We chose Signal Forms because they are the modern, stable API and `validateHttp` has debounce built in. The README has a section that shows, point by point, how every requirement of section D is met. Risk: the forms block is worth 15 points.

## 003 — Spartan/ui on Tailwind v4 instead of PrimeNG or Material
PrimeNG 22 and later need a commercial license key, and v21 doesn't install on Angular 22. Spartan is MIT, the helm styles live in our repo (easy to match the dark mockup), and the CDK provides a11y. The server sorts and pages the accounts table, so we use the helm table directly, with our own sortable headers (`aria-sort`) and pagination; TanStack Table would only be a layer in between.

## 004 — Own signal stores, no NgRx
The data is small, nothing has to sync across features, `computed` covers derived state, and `providers` on the owning block or page (or on a route, with `withAutoCleanupInjectors()`) keep the scope per feature.

## 005 — Simplified FSD in 5 layers
`app → pages → features → entities → shared`. The layers sit directly in `src/` (`src/app`, `src/pages`, …), not nested in `src/app/`. Widgets are merged into features to keep things simple. Features never import each other, and shared dialogs are child routes. See `ARCHITECTURE.md`.

## 006 — json-server 0.17 with a custom server.js
v1 dropped middleware and custom routes, and we need `check-unique`, the delay, failure injection and POST defaults.

## 007 — Data shape: 7 collections + `lookups`
Data that is only read is nested in the account. A separate collection exists only for mutation by id or server-side filtering. See `DATA-MODEL.md`.

## 008 — The resolver loads only the account
The other account blocks load on the page, each with its own skeleton and error state. A resolver blocks navigation, so anything it loads can never show a loader.

## 009 — Search with `name_like`, not `q`
`q` is a full-text search that also matches nested fields such as attention text, which would give false hits.

## 010 — Hosting: one Vercel project, the mock API data in Upstash Redis
The app and the API share one Vercel project and one origin, so the front end keeps calling `/api` and needs no CORS. The built Angular app is served from the CDN, so the first page never waits for a server to wake up. `api/index.js` exports `mock-api/server.js` as a Vercel Function, and `vercel.json` rewrites `/api/*` to it and every other path to `index.html`.

A Vercel Function can't write files, and each instance has its own memory. The first version kept the data in memory, and on the live site a new account was sometimes missing on the next request (another instance, its own copy). So on Vercel the whole database is one JSON value in Upstash Redis (free plan, connected through the Vercel Marketplace): every request reads it, and a write saves it back before it answers. The key expires a day after the last change, which resets the demo to the seed without a cron. Two writes at the same moment can lose one of them; fine for a demo.

Rejected: Render free (sleeps after 15 min, about a minute to wake up), Koyeb (no free plan for new users), Fly.io (needs a card), hosted mock services (no custom rules: 401, `check-unique`, 409, `X-Mock-Fail`).
