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

## OPEN — API hosting in production
The front end goes to Vercel. Options for the API:
1. **(leaning)** json-server inside a Vercel Function with Upstash Redis as storage (one JSON key). Keeps json-server semantics, about 1 h of work.
2. NestJS + Prisma + Neon: a real backend, but 3–5 h to reimplement filters, paging and check-unique.
3. In-memory Vercel Function: fastest, but each instance has its own data.
4. MSW in the production build: no backend, but json-server semantics have to be reimplemented.
5. Render free: cold starts of about a minute; likely rejected.

Whichever option is chosen, it needs a reset to the seed (a secret endpoint or a daily cron). Front-end code doesn't depend on this choice: only `apiUrl` changes.
