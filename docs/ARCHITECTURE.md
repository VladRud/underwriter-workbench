# Architecture

## Layers: simplified Feature-Sliced Design

| Layer | Holds | May import |
|---|---|---|
| `app/` | shell, `app.config.ts` (registers the interceptors), `app.routes.ts` | everything below |
| `pages/` | one folder per route: lazy route file (with its resolver), page component that provides the route's stores | features, entities, shared |
| `features/` | every block on screen together with its own forms and dialogs | entities, shared |
| `entities/` | business entities: types, API, stores, small presentational UI | shared |
| `shared/` | no business logic: HTTP helpers, UI primitives (helm and our own), pure utils, config | no other layer |

Rules:
1. Imports go downward only.
2. Slices on the same layer don't import each other.
   - If two features need the same thing, it moves into `entities` or `shared`.
   - A dialog reachable from two places becomes a child route.
   - Account-scoped API methods take `accountId` as a required parameter. The caller injects `AccountStore` and passes its id.
3. Import a slice only through its `index.ts` (specs may also import its `testing.ts`, the slice's test builders). `eslint-plugin-boundaries` enforces rules 1–3.
4. Segments: `ui/` (rendering), `model/` (stores, types, form schemas), `api/` (HTTP only), `lib/` (pure functions, plus guards and resolvers). Tests sit next to the code as `*.spec.ts`.

Not used: `processes`, a separate `widgets` layer, `@x` cross-imports.

## Folder tree

```text
src/
├── app/          app.ts (shell: <app-header/> <app-main-nav/> <router-outlet/> <hlm-toaster/>)
│                 app.config.ts, app.routes.ts, title.strategy.ts
├── pages/
│   ├── dashboard/   dashboard.routes.ts (lazy; child new-account + roleGuard)
│   │                dashboard.page.ts (provides NewAccountStore)
│   ├── account/     account.routes.ts (lazy; resolves the account; children
│   │                policies/new, policies/:policyId/edit + roleGuard)
│   │                account.page.ts (provides AccountStore and PolicyStore)
│   └── not-found/  forbidden/  coming-soon/
├── features/
│   ├── header/            ui/ header, account-search, user-menu
│   ├── main-nav/          ui/main-nav, model/nav-items
│   ├── work-queue/        ui/ work-queue (block), work-queue-filters, work-queue-grid · model/work-queue-table.store
│   ├── portfolio-goals/  quick-actions/  market-intelligence/
│   ├── accounts-table/    ui/ accounts-table (block), accounts-toolbar, accounts-grid, columns · model/accounts-table.store
│   ├── create-account/    ui/create-account-dialog · model/account.schema
│   ├── account-header/  needs-attention/  policy-cards/  account-status/
│   ├── performance-metrics/ ui/ performance-metrics, history-dialog · lib/ exposure-bars, history-view
│   ├── decision-support/  ui/ decision-support, winnability-panel, recommendations · model/recommendations.store · lib/winnability-view
│   ├── communication/     ui/ communication, message-card, reply-form · model/ messages.store, messages-table.store
│   ├── policies-table/    ui/ policies-table, delete-policy-dialog · model/policies-table.store
│   └── policy-form/       ui/policy-form-dialog · model/policy.schema
├── entities/
│   ├── session/      api/auth.interceptor · model/auth.store (root) · lib/role.guard · ui/viewer-lock
│   ├── task/         api/task.api · model/task.store (root) · ui/task-status-dot
│   ├── lookups/      model/lookups.store (root)
│   ├── account/      api/account.api · lib/ levels, account.resolver · model/ account.store, new-account.store · ui/ account-status-dot, loss-ratio-badge, winnability-badge, winnability-dots
│   ├── policy/       api/policy.api · model/policy.store · ui/ policy-status-dot, lob-icon, rate-change · lib/rate-change
│   ├── message/      api · model (types)
│   ├── recommendation/ api · model (types)
│   └── goal/  news/  api/goal.api, api/news.api · model (types)
└── shared/
    ├── api/     error/ (ApiError, error.interceptor, SKIP_ERROR_TOAST) · http/ (API_URL, http-params) · list/ (SortOrder, ListQuery, jsonServerParams)
    ├── ui/      helm/*, pill, pager, block-state, status-dot,
    │            line-chart, bar-list, ranked-bar-list, target-gauge, target-progress, stepper, dot-scale, color-icon,
    │            section, metric, more-link, check-mark, filter-menu and group-menu (own entry points) · tone, swatch
    ├── lib/     url/ (url-param, url-sync) · table/ (table-state) · optimistic/ (optimistic.service) · router/ (route-dialog) · format/ (initials, compact-currency, usd, short-month) · text/ (matches-text) · toast.service
    └── config/  paths.ts (route path constants)
```

At the repo root: `mock-api/` (server.js, seed.json, db.json in .gitignore), `e2e/`, `.github/workflows/ci.yml`, `docs/`, `proxy.conf.json` and `vercel.json`.

## Data flow

1. A component never calls `HttpClient`. It reads signals from a store, or holds a read-only resource that comes from an entity API.
2. Each `api/` file is an `XxxApi` class with `@Injectable({ providedIn: 'root' })`, so any layer above can inject it. It only builds `httpResource`s and returns mutation Observables. It holds no state and shows no toasts. Its resource methods are called from the caller's injection context (a store or component field), so each resource is destroyed with its caller.
   - Account-scoped reads take the account id as a required parameter: `PolicyApi.list(accountId: Signal<number>)` reads `/accounts/:id/policies`. Writes go by the entity's own id; `PolicyApi.create(accountId, draft)` also takes it.
3. Stores keep the resources and expose `computed` values. Mutations go through `OptimisticService` with the store's resource (see Optimistic mutation).
4. Interceptors hold the cross-cutting concerns (`auth.interceptor` in `entities/session`, `error.interceptor` in `shared/api`): the auth header, error → `ApiError` → toast, and one retry for GET requests on status 0 or 5xx. These are the only places that use RxJS operators.

### Tables and the URL

- **One state per table.** A table store extends `TableState` (`shared/lib/table`): the table's filters, sort, order and page as one read-only object, changed only through the base's methods. Any change but the page itself goes back to page 1. The store passes the filter defaults and the name of its rows, and answers how many rows there are; the paging numbers and the empty-state text ("No accounts match the filters." / "No accounts yet.") come from the base. The base knows nothing about the server or the URL.
- **The store is the one place for a table's filters:** their defaults, how they look in the URL, which options a filter menu shows. Components render the store and call its methods; they hold no filter logic.
- **State first, the URL is a mirror.** A store that wants its state in the URL calls `syncWithUrl` (`shared/lib/url`), the only code that touches the URL. It reads the URL into the state at start and on navigations the block didn't make, writes every state change back, keeps each block under its own key prefix (`wq-`, `acc-`), leaves defaults out and other blocks' params alone, and lives as long as the caller's injector. How one value reads from and writes to the URL is a small codec (`url-param`).
- **Server or memory.** A server table sends its state as the request; filters are named as the server names them, and the entity API turns a list query into params with `jsonServerParams()` (`shared/api`). An in-memory table filters a list it already holds.

### Account page

- `accountResolver` (`entities/account`) loads only `GET /accounts/:id`. The header, attention, metrics, status, compliance and winnability are fields on the account, so they render at once. A 404 shows the not-found page with `RedirectCommand`, keeping the URL.
- The page component provides the account's stores, so its blocks and the child routes inside its outlet share them. `AccountStore` reads the resolved account from the route data. An entity can't import another entity, so the page creates `PolicyStore` with `AccountStore.id`.
- Policies load in `PolicyStore` (entities), which holds their writes too. Several blocks and the policy form share it, so it is an entity store; an entity can't import `AccountStore`, so it is a plain class the page creates with `AccountStore.id`. Messages and recommendations are used by one block each, so their stores live in that feature (`MessagesStore`, `RecommendationsStore`) and inject `AccountStore` themselves.
- Each block has its own skeleton, empty state and error state with Retry, so a failure in one block doesn't break the others.
- Moving from `/accounts/101` to `/accounts/102` reuses the same page and its stores, which is why every resource is driven by the `AccountStore.id` signal.
- The router scrolls a new page to the top and `#fragment` links to their target; `syncWithUrl` navigations opt out, so a filter change keeps the page where it is. The dialog routes opt out the same way: their links say `scroll="manual"`, and `routeDialogCloser()` (`shared/lib`) closes them back to the parent route with `scroll: 'manual'` and the query kept.

### Dialogs

- A dialog that writes is a child route (`/dashboard/new-account`, `/accounts/:id/policies/new`, `…/policies/:policyId/edit`, `…/policies/:policyId/delete`) guarded by `roleGuard(Role.Underwriter)`, rendered in the page's `<router-outlet>`, so it shares the page's stores. It gets the id from the route, calls the store itself and closes; the block that opened it keeps no state and redraws from the store. Its component holds an `hlm-dialog` with `state="open"`; closing it (Esc, ×, Cancel, Save) navigates back to the parent.
- Dialogs that only show something (View history, View trend) are plain `hlm-dialog`s inside their block.
- The page builds its blocks anew for each account (`@for` over the account id), so a block's own state (search, filters, tab) starts over; the page stores follow the id.

## Theme

One theme for both screens, measured from `docs/mockups/*.svg`. Each layer only uses the ones above it:

1. **Tokens** (`styles.css`): colours (one text colour, one muted, the tones success / warning / danger / info, `brand` for avatars), radii, and the type scale — Tailwind's own steps 12 · 14 · 16 · 18 · 24 · 32 · 56 with weights 300–600.
2. **Helm theming** (`shared/ui/helm`, marked `Theme:`): the defaults of every part follow the mockups (cards, card titles 24, descriptions 14 muted, tables 16 with 12-px caps headers, buttons and pills 16, badges, inputs as filled pills, tabs). Differences are inputs, not classes: card `variant` (`panel`, `inset`, `highlight`, `warning`), card title `tone`, badge `size` / `variant` (`counter`, `counter-active`), button `variant` (`tool`, `soft`, `ring`) and `size` (`inline`), and the `appPill` `variant` (`tab`, `tool`, `ring`) and `size` (`sm`, `md`, `lg`, `toolbar`, `icon`). Base element styles (e.g. `address`) are in `styles.css`.
3. **Text roles** (`styles.css` utilities): `page-title`, `section-title`, `group-title`, `metric`, `metric-note`, `body-text`, `body-muted`, `meta-text`, `label-caps`, `caption-caps`, `figure-strong`, `figure-accent`, and the rules `divided-x`, `dashed-rule-e`.
4. **Our shared components** (`shared/ui`): own visuals that helm lacks (gauge, progress, bars, stepper, chart, status dot, pill) and the repeated page patterns (`app-section`, `app-metric`, `a[appMoreLink]`, `app-check-mark`). Tone colours come from the `Tone` maps (`TONE_TEXT`, `TONE_BG`, `TONE_GRADIENT`, `TONE_BADGE`).
5. **Templates** (features, pages, entities): layout classes and roles only.

## Stores

| Store | Slice, scope | State | Derived | Mutations |
|---|---|---|---|---|
| `AuthStore` | entities/session, root | user (mock), role (signal, resets to underwriter on reload) | initials, canEdit | switchRole |
| `TaskStore` | entities/task, root (one list for the header and the work queue) | items | openTasks | complete (optimistic) |
| `WorkQueueTableStore` | features/work-queue, the block's `providers` | `TableState`, in the URL; tasks from `TaskStore` | rows and counts per filter (in memory) | from `TableState` |
| `LookupsStore` | entities/lookups, root | lookups, one request per session | option lists | — |
| `AccountsTableStore` | features/accounts-table, the block's `providers` | `TableState`, in the URL; the page from the server | filter and group menus, row groups, total, pageCount | from `TableState`; reloads when `NewAccountStore` creates an account |
| `NewAccountStore` | entities/account, the dashboard page's `providers` | the account created last | — | create (not optimistic) |
| `AccountStore` | entities/account, the account page's `providers` | account from the resolver | id | — |
| `PolicyStore` | entities/policy, the account page's `providers` | resource, selectedId | items (the loaded policies), isPending (a new policy not saved yet) | add, update, remove (optimistic) |
| `MessagesTableStore` | features/communication, the block's `providers` | `TableState` (search, status) over the messages resource | filtered messages, filter menu | from `TableState` |
| `PoliciesTableStore` | features/policies-table, the block's `providers` | `TableState` (search, status, line) over `PolicyStore` | filteredPolicies, totals of the rows shown, filter menu | from `TableState` |
| `MessagesStore` | features/communication, the block's `providers` | resource | items | reply (optimistic) |
| `RecommendationsStore` | features/decision-support, the Recommendations block's `providers` | resource | — | apply (optimistic) |

Goals and News have no store: the feature component holds `inject(GoalApi).list()` or `inject(NewsApi).latest()` as a field. Messages and policies are filtered in memory by their block's `TableState` store, like the work queue; a store lists its Filter menu's sections as data (`FilterSection`), and `app-filter-menu` (`@shared/ui/filter-menu`, its own entry point because it pulls in the CDK overlay) draws them over the table's own `isOn`, `toggle`, `filtersOn(keys)` and `clearFilters(keys)`. Group works the same way in all three tables. `TableState` only holds `group` (a row field or `null`; changing it goes back to page 1, and My accounts mirrors it in the URL). The store lists the options as data (`GroupOption`, with `labels` for values shown differently, like a filter section) and splits its rows with `groupRows(rows, group, options)` from `shared/lib/table`: groups in the order their first rows come, nothing sorted on the client. My accounts sends `group` to the server, which sorts by it first. `app-group-menu` (`@shared/ui/group-menu`) only takes `[options]` and `[value]` and emits `(valueChange)`; the template patches the state.

Stores are provided by the block or page component that owns them and are destroyed with it. Store classes use `@Injectable()` with no `providedIn`; `PolicyStore` is a plain class the account page creates with the account id.

## Optimistic mutation

`OptimisticService` (`shared/lib/optimistic`) remembers which items are being saved, so it is not in root: each owner of writes provides its own instance (the account page for `PolicyStore`, the Communication and Recommendations blocks, the app config for the root `TaskStore`), and ids of different lists never mix. A store passes its list resource, the item's id and the request: `patch(list, id, changes, request)` changes one item, `update(list, id, change, request, settle?)` any change of the list (add, remove):

1. The list remembers its value, shows `change` at once and marks the item as being saved (`isPending(id)`).
2. The request is awaited with `firstValueFrom`.
3. On success `settle` may put the server's answer in: a new policy gets its real id in place of the temporary negative one.
4. On error the list goes back to the remembered value. The promise resolves to `false`; the error toast comes from the interceptor.
5. Either way the item stops being saved.
6. If the resource loaded anew meanwhile (the page moved to another account), a late answer leaves the new list alone: a value written here is `local` until the next load.

Known limit (a `shortcut:` in the code): a failed write puts back the whole list, so a write that succeeded meanwhile disappears from the screen until the next load. One user clicks one thing at a time, so it is accepted. Every write shows a loader while it is saved: a policy or task row is dimmed (`aria-busy`) with a spinner next to its status, and its ⋮ menu says "Saving…"; Apply and Reply show a spinner and "Applying…" / "Sending…". Delete is the one write that waits: the row stays, with its loader, until the server confirms (`change` leaves the list as it is, `settle` takes the row out). The policy form closes on Save and leaves the rest to the store, as FEATURES describes.

## Errors

| Status | `ApiError.kind` | Toast | Behaviour |
|---|---|---|---|
| 0 | network | "Can't reach the server." | GET retried once |
| 401 | unauthorized | "Session expired." | — |
| 403 | forbidden | "You don't have permission to do that." | — |
| 404 | not-found | none | resolver redirects, or the block shows an empty state |
| 409/422 | validation | server message | — |
| 5xx | server | "Something went wrong. Try again." | GET retried once |

`SKIP_ERROR_TOAST` (an `HttpContextToken`) turns off the global toast for a request that handles its own failure: the policy number check, which lets the number through when the check fails. Mutations keep the global toast; the store only rolls back.

## How signals cover the RxJS items in the rubric

| Rubric item | Our solution |
|---|---|
| cancellation / `switchMap` | `httpResource` cancels the previous request when its params change |
| caching / `shareReplay` | one resource in a store that every consumer reads (`LookupsStore`); route-scoped stores |
| debounce | `debounced()`, `validateHttp({ debounce })` |
| error paths | `catchError` and `retry` in `error.interceptor` |
| no memory leaks | no `.subscribe()` in feature code; resources are tied to injectors |
