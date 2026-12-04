# Architecture

## Layers: simplified Feature-Sliced Design

| Layer | Holds | May import |
|---|---|---|
| `app/` | shell, `app.config.ts` (registers the interceptors), `app.routes.ts` | everything below |
| `pages/` | one folder per route: route file with `providers`, page component, resolver | features, entities, shared |
| `features/` | every block on screen together with its own forms and dialogs | entities, shared |
| `entities/` | business entities: types, API, stores, small presentational UI | shared |
| `shared/` | no business logic: HTTP helpers, UI primitives (helm and our own), pure utils, config | no other layer |

Rules:
1. Imports go downward only.
2. Slices on the same layer don't import each other.
   - If two features need the same thing, it moves into `entities` or `shared`.
   - A dialog reachable from two places becomes a child route.
   - Account-scoped API methods take `accountId` as a required parameter. The caller injects `AccountStore` and passes its id.
3. Import a slice only through its `index.ts`. `eslint-plugin-boundaries` enforces rules 1–3.
4. Segments: `ui/` (rendering), `model/` (stores, types, form schemas), `api/` (HTTP only), `lib/` (pure functions). Tests sit next to the code as `*.spec.ts`.

Not used: `processes`, a separate `widgets` layer, `@x` cross-imports.

## Folder tree

```text
src/
├── app/          app.ts (shell: <app-header/> <app-main-nav/> <router-outlet/> <hlm-toaster/>)
│                 app.config.ts, app.routes.ts, title.strategy.ts
├── pages/
│   ├── dashboard/   dashboard.routes.ts (children: new-account)
│   │                dashboard.page.ts
│   ├── account/     account.routes.ts (providers: AccountStore, PolicyStore, MessageStore,
│   │                RecommendationStore; children: policies/new, policies/:policyId/edit + roleGuard)
│   │                account.resolver.ts, account.page.ts
│   └── not-found/  forbidden/  coming-soon/
├── features/
│   ├── header/            ui/ header, account-search, user-menu
│   ├── main-nav/          ui/main-nav, model/nav-items
│   ├── work-queue/        ui/ work-queue (block), work-queue-filters, work-queue-grid · model/work-queue-table.store
│   ├── portfolio-goals/  quick-actions/  market-intelligence/
│   ├── accounts-table/    ui/ accounts-table (block), accounts-toolbar, accounts-grid, columns · model/accounts-table.store
│   ├── create-account/    ui/create-account-dialog · model/account.schema
│   ├── account-header/  needs-attention/  performance-metrics/  policy-cards/  account-status/
│   ├── decision-support/  ui/ decision-support, winnability-panel, recommendations
│   ├── communication/     ui/ communication, message-card, reply-form · lib/filter-messages
│   ├── policies-table/    ui/ policies-table, policies-toolbar, delete-policy-dialog
│   └── policy-form/       ui/policy-form-dialog · model/policy.schema
├── entities/
│   ├── session/      api/auth.interceptor · model/auth.store (root) · lib/role.guard
│   ├── task/         api/task.api · model/task.store (root) · ui/task-status-dot
│   ├── lookups/      model/lookups.store (root)
│   ├── account/      api/account.api · lib/levels · model/account.store · ui/ account-status, loss-ratio-badge, winnability-badge
│   ├── policy/       api/policy.api · model/policy.store · ui/policy-status · lib/rate-change
│   ├── message/      api · model/message.store
│   ├── recommendation/ api · model/recommendation.store
│   └── goal/  news/  api/goal.api, api/news.api · model (types)
└── shared/
    ├── api/     error/ (ApiError, error.interceptor, SKIP_ERROR_TOAST) · http/ (API_URL, http-params) · list/ (SortOrder, ListQuery, jsonServerParams)
    ├── ui/      helm/*, pill, pager, block-state, status-dot,
    │            charts (line-chart, bar-list), target-gauge, target-progress, stepper
    ├── lib/     url/ (url-param, url-sync) · table/ (table-state) · format/ (initials, compact-currency) · toast.service, optimistic, aggregate
    └── config/  paths.ts (route path constants)
```

At the repo root: `mock-api/` (server.js, seed.json, db.json in .gitignore), `e2e/`, `.github/workflows/ci.yml`, `docs/`, `proxy.conf.json` and `vercel.json`.

## Data flow

1. A component never calls `HttpClient`. It reads signals from a store, or holds a read-only resource that comes from an entity API.
2. Each `api/` file is an `XxxApi` class with `@Injectable({ providedIn: 'root' })`, so any layer above can inject it. It only builds `httpResource`s and returns mutation Observables. It holds no state and shows no toasts. Its resource methods are called from the caller's injection context (a store or component field), so each resource is destroyed with its caller.
   - Account-scoped reads take the account id as a required parameter: `PolicyApi.list(accountId: Signal<number>)` reads `/accounts/:id/policies`. Writes go by the entity's own id; `PolicyApi.create(accountId, draft)` also takes it.
3. Stores keep the resources and expose `computed` values. Mutations go through `optimistic()`.
4. Interceptors hold the cross-cutting concerns (`auth.interceptor` in `entities/session`, `error.interceptor` in `shared/api`): the auth header, error → `ApiError` → toast, and one retry for GET requests on status 0 or 5xx. These are the only places that use RxJS operators.

### Tables and the URL

- **One state per table.** A table store extends `TableState` (`shared/lib/table`): the table's filters, sort, order and page as one read-only object, changed only through the base's methods. Any change but the page itself goes back to page 1. The store passes the filter defaults and answers how many rows there are; the paging numbers come from the base. The base knows nothing about the server or the URL.
- **The store is the one place for a table's filters:** their defaults, how they look in the URL, which options a filter menu shows. Components render the store and call its methods; they hold no filter logic.
- **State first, the URL is a mirror.** A store that wants its state in the URL calls `syncWithUrl` (`shared/lib/url`), the only code that touches the URL. It reads the URL into the state at start and on navigations the block didn't make, writes every state change back, keeps each block under its own key prefix (`wq-`, `acc-`), leaves defaults out and other blocks' params alone, and lives as long as the caller's injector. How one value reads from and writes to the URL is a small codec (`url-param`).
- **Server or memory.** A server table sends its state as the request; filters are named as the server names them, and the entity API turns a list query into params with `jsonServerParams()` (`shared/api`). An in-memory table filters a list it already holds.

### Account page

- `accountResolver` loads only `GET /accounts/:id`. The header, attention, metrics, status, compliance and winnability are fields on the account, so they render at once. A 404 redirects to `/not-found` with `RedirectCommand`.
- Policies, messages and recommendations load with `PolicyApi.list(accountId)`, `MessageApi.list(accountId)` and `RecommendationApi.list(accountId)`; the id comes from `AccountStore`.
- Each block has its own skeleton, empty state and error state with Retry, so a failure in one block doesn't break the others.
- Moving from `/accounts/101` to `/accounts/102` reuses the same route injector, which is why every resource is driven by the `AccountStore.id` signal.

## Stores

| Store | Slice, scope | State | Derived | Mutations |
|---|---|---|---|---|
| `AuthStore` | entities/session, root | user (mock), role (signal, resets to underwriter on reload) | initials, canEdit | switchRole |
| `TaskStore` | entities/task, root (one list for the header and the work queue) | items | openTasks | complete (optimistic) |
| `WorkQueueTableStore` | features/work-queue, the block's `providers` | `TableState`, in the URL; tasks from `TaskStore` | rows and counts per filter (in memory) | from `TableState` |
| `LookupsStore` | entities/lookups, root | lookups, one request per session | option lists | — |
| `AccountsTableStore` | features/accounts-table, the block's `providers` | `TableState`, in the URL; the page from the server | filter menu, total, pageCount | from `TableState`; reload after create (phase 5) |
| `AccountStore` | entities/account, `/accounts/:id` route | account from resolver | complianceProgress, factorsUp/Down | — |
| `PolicyStore` | entities/policy, `/accounts/:id` route | resource, activeId | totals, exposure | add, update, remove (optimistic) |
| `MessageStore` | entities/message, `/accounts/:id` route | resource | — | reply (optimistic) |
| `RecommendationStore` | entities/recommendation, `/accounts/:id` route | resource | — | apply (optimistic) |

Goals and News have no store: the feature component holds `inject(GoalApi).list()` or `inject(NewsApi).latest()` as a field. Client-side filters for messages and policies are local signals in the feature.

Route stores are destroyed when you leave the route because of `withAutoCleanupInjectors()`. Store classes use `@Injectable()` with no `providedIn`.

## Optimistic mutation

1. Take a snapshot: `prev = res.value()`.
2. Update the resource value with `res.value.update(…)`. A POST gets a temporary negative id and `pending: true`.
3. Await the request with `firstValueFrom`.
4. On success, replace the temporary entity with the server response.
5. On error, put back the snapshot with `res.value.set(prev)`, show a toast and rethrow, so that `submit()` turns it into a form error.

While an entity is pending, actions on it are disabled, so mutations can't overtake each other and no queue is needed.

## Errors

| Status | `ApiError.kind` | Toast | Behaviour |
|---|---|---|---|
| 0 | network | "Can't reach the server." | GET retried once |
| 401 | unauthorized | "Session expired." | — |
| 403 | forbidden | "You don't have permission to do that." | — |
| 404 | not-found | none | resolver redirects, or the block shows an empty state |
| 409/422 | validation | server message | — |
| 5xx | server | "Something went wrong. Try again." | GET retried once |

`SKIP_ERROR_TOAST` (an `HttpContextToken`) turns off the global toast for requests that show their own toast: the async validator and the mutations.

## How signals cover the RxJS items in the rubric

| Rubric item | Our solution |
|---|---|
| cancellation / `switchMap` | `httpResource` cancels the previous request when its params change |
| caching / `shareReplay` | one resource in a store that every consumer reads (`LookupsStore`); route-scoped stores |
| debounce | `debounced()`, `validateHttp({ debounce })` |
| error paths | `catchError` and `retry` in `error.interceptor` |
| no memory leaks | no `.subscribe()` in feature code; resources are tied to injectors |
