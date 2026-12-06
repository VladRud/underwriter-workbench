# Underwriting Workbench — guide for Claude

An Angular 22 test assignment: two screens (Dashboard and Account) for an insurance underwriter, backed by a json-server mock API, with tests, CI and hosting. The time budget is 8–12 hours, so prefer the simplest solution that meets the requirement.

Read these before non-trivial work:

- `docs/REQUIREMENTS.md`: what the assignment demands and how it is graded. This is the source of truth for scope.
- `docs/ARCHITECTURE.md`: layers, folder rules, state and data flow.
- `docs/DATA-MODEL.md`: the seed collections and every endpoint.
- `docs/FEATURES.md`: the behaviour of every block on screen.
- `docs/ROADMAP.md`: phases, what to cut when time runs short, and the submission checklist.
- `docs/DECISIONS.md`: decisions already taken. Do not reopen them without asking.
- `docs/mockups/*.png`: the design. Compare against it when building UI.

## Non-negotiable

- Everything in the repo is in English: code, comments, commits, PR text, docs. No Cyrillic anywhere.
- Don't add features that are neither in `docs/REQUIREMENTS.md` nor on the mockups. If something seems missing, ask.
- No `any`, no `console.log`, no `.subscribe()` in feature code, and no NgModules.

## Commands

```bash
npm run start:all   # mock API on :3001 + ng serve (proxy /api → :3001)
npm run start:api   # mock API only
npm run api:reset   # copy mock-api/seed.json → mock-api/db.json
npm run lint
npm test            # Vitest, single run
npm run build
npm run e2e         # Playwright; starts its own API (port 3101, fresh seed, db.e2e.json) + app on 4300
```

After every change, run `npm run lint && npm test && npm run build` before saying the work is done (the `verify` skill does this). Run e2e when routing, forms or a whole screen changed.

## Architecture: simplified FSD, five layers

```
src/
  app/       shell (header + nav + outlet + toaster), config (registers the interceptors), routes
  pages/     one folder per route; provides route-scoped stores; composes features
  features/  every on-screen block and its own forms/dialogs (header, work-queue, accounts-table, policy-form, …)
  entities/  business entities: model types, api, stores, small UI (session, task, account, policy, message, …)
  shared/    no business logic: api helpers, ui (helm + own primitives), lib, config
```

- Imports go downward only: `app → pages → features → entities → shared`. Nothing imports upward or sideways.
- Features never import other features. Entities never import other entities. Put shared code one layer down.
  - A dialog opened from two places is a child route, linked from both places (`/dashboard/new-account`, `/accounts/:id/policies/new`).
- Import a slice only through its `index.ts` (specs may also import a slice's `testing.ts` builders), using the aliases `@app @pages @features @entities @shared`. `eslint-plugin-boundaries` enforces both rules.
- Segments inside a slice are `ui/` (rendering only), `model/` (stores, types, form schemas), `api/` (HTTP only, no state) and `lib/` (pure functions, plus the guards and resolvers the router calls).
- The header is independent. It lives in `features/header`, is rendered once by the shell, and must never know about pages.

## Angular conventions

- Use Angular 22 APIs: standalone components (the default), `inject()`, `input()` / `output()` / `model()`, `@if` / `@for (…; track …)` / `@switch` / `@let`, and OnPush (the default).
- A component keeps its template in a separate `.html` file (`templateUrl`), never inline.
- Closed sets of values are string enums (`enum PolicyStatus { Active = 'Active' }`), not string-literal unions. The enum values are the strings the API sends.
- Signals first.
  - Reads use `httpResource`, which already gives you cancellation, last-request-wins and loading/error status. `cacheInterceptor` (`shared/api`) shares a GET in flight and reuses its answer for 60 s; any write drops the whole cache.
  - Derived values use `computed`, plus `linkedSignal` where state must reset when its source changes.
  - Debounce with `debounced(signal, ms)`.
  - RxJS is allowed only in interceptors (`retry`, `catchError`) and for an occasional throttle that is turned into a signal with `toSignal`.
- Writes go through store methods over the store's own `OptimisticService` (`shared/lib/optimistic`, created with `new OptimisticService(this.policies)`): `patch`, `add` or `remove` show the change at once, the item is pending (`isPending(id)`, a loader in the UI) until the request answers, and a refusal takes back only that change (the toast comes from the error interceptor).
- Forms use Signal Forms (`@angular/forms/signals`), not Reactive Forms. A field is spartan's `hlm-field` (label, control, `hlm-field-error` with the validator's message); when errors show is spartan's default (touched, and every field is touched on submit). That is a deliberate deviation from the assignment and is documented in the README. Check the exact API names (`form`, `schema`, `required`, `validate`, `validateHttp`, `submit`, …) with the Angular CLI MCP `search_documentation` tool before you write the form code.
- Service scope:
  - Feature and entity stores use `@Injectable()` with no `providedIn`, and are listed in the `providers` of the block or page that owns them, so they die with it. `PolicyStore` is a plain class the account page creates with the account id.
  - Only these live in root: `AuthStore`, `TaskStore`, `LookupsStore`, the stateless `ToastService`, and the stateless `XxxApi` services in `entities/*/api`.
  - An `XxxApi` holds no state. Its resource methods are called from an injection context (a store field or a component field), so the resource lives and dies with the caller, not with root.
  - Beware that `@Service()` provides in root by default.
- The router uses `withComponentInputBinding()`, so route params arrive as page `input()`s, and `withAutoCleanupInjectors()`, so route stores are destroyed when you leave the route.
- The URL is the source of truth for dashboard filters, sort, group, page and tab. State lives in signals; a store that wants it in the URL mirrors it with `syncWithUrl()` from `@shared/lib`, under its own key prefix. Pages don't relay it. A table store extends `TableState` (one state object, changed with `patch()`). Server param names (`name_like`, `_sort`, …) live only in the entity API. Default values are not written to the URL.

## Data and API

- json-server **0.17.x** (not v1) runs through `mock-api/server.js`. The server adds:
  - the `/api` prefix;
  - a response delay set by `API_DELAY` (400 ms locally, none on Vercel);
  - forced failures through `X-Mock-Fail: 500` or `?__fail=1`;
  - 401 when there is no `Authorization` header;
  - `GET /policies/check-unique`, which must be registered before the router;
  - default values for nested fields on `POST /accounts`.
- In production it runs as a Vercel Function (`api/index.js`, `vercel.json`) with the data as one JSON value in Upstash Redis, reset to `seed.json` a day after the last change (`docs/DECISIONS.md` 010).
- Data rules:
  - ids are numbers;
  - money is a plain number in dollars, and percentages are numbers;
  - dates are ISO strings, and only the UI formats them.
- Account search uses `name_like`, not `q`, because `q` also matches nested fields.
- The account resolver loads only `GET /accounts/:id`. Policies, messages and recommendations load on the page, and each block has its own skeleton, empty state and error state with Retry.

## UI

- Spartan/ui:
  - brain comes from npm;
  - helm components are copied by the CLI into `src/shared/ui/helm/`;
  - change helm only for theming.
- Tailwind v4, with theme tokens in `styles.css`. Don't hard-code hex colours in components.
- The look is one theme, in layers (see `docs/ARCHITECTURE.md`, Theme): tokens in `styles.css` → helm theming (with `variant` / `size` / `tone` inputs) → text roles in `styles.css` → our shared components → templates.
- `docs/mockups/*.svg` hold the exact geometry (colours, borders, radii, sizes; text is outlined, so measure glyph heights). Check UI against them, not only against the PNGs.
- Use helm components as they are, with their `variant`, `size` and `tone` inputs. Templates in features, pages and entities hold only layout classes (flex, grid, gap, width, spacing, `sr-only`) and the text roles from `styles.css`: `page-title`, `section-title`, `display-title`, `group-title`, `metric`, `metric-note`, `body-text`, `body-muted`, `meta-text`, `label-caps`, `caption-caps`, `figure-strong`, `figure-accent`, `body-excerpt`, plus the rules `divided-x`, `dashed-rule-e`, `scrollbar-none`. Helm parts take their differences as inputs too (table `sticky` / `interactive` / `align`, input `size`, dialog content `size`); a tone colour goes through `[appToneText]`. No raw sizes, weights or colours there; if a case has no role, add a role (or a helm variant) instead of styling one block. `hlmCardDescription` goes only in a card header; elsewhere use `meta-text`.
- Write our own component only when Spartan has nothing equivalent: target-gauge, target-progress, winnability-badge, stepper, line-chart, bar-list, ranked-bar-list, block-state, the `appPill` button shape, and the repeated page patterns `app-section` (section title + content), `app-metric` (big figure + note), `a[appMoreLink]` ("See more →"), `app-check-mark`, `app-dot-scale`, `app-color-icon` (palette `Swatch`), `[appToneText]` (a tone's text colour), `[appFocusFallback]` (keeps focus in a block when the focused element leaves the page), and `app-filter-menu` / `app-group-menu` (imported from `@shared/ui/filter-menu` and `@shared/ui/group-menu`: they pull in the CDK overlay, so they stay out of the initial `@shared/ui` barrel). Raw scale classes are allowed only inside these components. Tables are plain helm tables; sort headers live in the table component, and row focus is `appRovingRows` on the table with `appRovingRow` on each data row (arrows, Home, End, Enter; a row's own buttons are tabbable only on the active row).
- The initial bundle holds only the shell. Code the shell reaches (header, main nav, the task entity behind the open-tasks count, the account entity behind the account route's resolver) imports shared UI through single entry points (`@shared/ui/pill`, `@shared/ui/status-dot`, `@shared/ui/dot-scale`, `@shared/ui/tone`), never the `@shared/ui` barrel, which would pull every shared component in. The toaster loads in `@defer (on idle)` and `ToastService` imports sonner on the first toast.
- A11y:
  - every icon button gets an `aria-label` with context;
  - tables use roving focus and `aria-sort`;
  - colour is never the only signal.

## Tests

- Unit tests use Vitest with Angular Testing Library and sit next to the code as `*.spec.ts`. Test logic, not markup. Priorities:
  - pipes;
  - `table-state` and `url-sync`;
  - the policy schema;
  - the interceptors and the guard;
  - stores (cancellation, optimistic rollback).
- E2E uses Playwright with `@axe-core/playwright`. The happy path is in `e2e/happy-path.spec.ts`.

## Git

- Conventional Commits, for example `feat(accounts-table): sync filters with query params`.
- One roadmap phase per PR. Don't commit `mock-api/db.json`.

## Open questions (don't decide alone)

- How the mock role is chosen and kept. For now it is an in-memory switch in the avatar menu; persisting it (e.g. in localStorage) was rejected. Revisit before phase 7.
