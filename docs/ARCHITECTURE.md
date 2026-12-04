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

### Dashboard: URL as the source of truth

`?wq-filter=pending&acc-name_like=marine&acc-status=Active,Pending&acc-appetite=HIGH&acc-lob=…&acc-sort=renewalDate&acc-order=desc&acc-group=status&acc-page=2`

The state lives in signals; the URL is only its mirror, and only where a store asks for it.

1. `@shared/lib/table/table-state`: `TableState<Filters, SortField>` is a table's whole state as one object (`{ ...filters, sort, order, page }`; search is one of the filters) read-only (`state()`), and the one way to change it: `patch(changes)`. Any change but the page itself goes back to page 1. `SORT_ORDERS` gives the order options with their labels for a sort menu. `pageSize` is 10 unless a store overrides it. It also owns the paging numbers: `total` (the last known count is kept while the next page loads) and `pageCount`; the store only answers `rowCount()`. It knows nothing about the server or the URL.
2. `@shared/lib/url`: `syncWithUrl(state, setState, prefix, schema)` mirrors a state in the URL both ways (`<prefix>-<name>` per field, defaults left out, other params kept, the block's own navigations not read back). Both directions compare param by param (`ParamMap.get(key)` against what the state would write), so a navigation that changed only another block's params leaves the state alone, and an unchanged state doesn't navigate. Its two effects live as long as the caller's injector, so leaving the page stops them; nothing to clean up by hand. `url-param` has the field codecs (`text`, `oneOf`, `pageNumber`). It is the only code that touches the URL.
3. A table store extends `TableState` and decides the rest: `AccountsTableStore` mirrors its state in the URL with `syncWithUrl(this.state, (value) => this.patch(value), 'acc', …)` (`acc-name_like`, `acc-sort`, `acc-order`, `acc-page`), debounces the search (300 ms), loads the page with `AccountApi.list`, and answers `rowCount()` from `X-Total-Count` (0 after a failed load, so no pager under the error). `WorkQueueTableStore` is the in-memory case: all tasks come at once from `TaskStore`, the `filter` picks `filteredTasks`, and `rowCount()` is their length. A table without the URL (the policies table later) simply doesn't call `syncWithUrl`.
4. Filters are named as the server names them (`name_like`). The entity API turns a list query into params with one call, `jsonServerParams(query)` from `@shared/api`: filters go as they are (text trimmed), sort and paging become `_sort`, `_order` (only with a sort field), `_page`, `_limit`, empty values are dropped. Every list endpoint (accounts, tasks, messages, news) uses it.
5. The components read `store.state()` and change it with `store.patch(…)`, one job each: `accounts-table` provides the store and lays out the block, `accounts-toolbar` holds search, the Sort menu and "+ New", `accounts-grid` the headers (a click on the same column flips the order) and the rows with their arrow keys. How a status or a loss ratio looks lives with the entity (`entities/account/ui`); `shared/ui/pager` only emits the page asked for; from a page past the end (an old link) Previous goes to the last page there is.

### Account page

- `accountResolver` loads only `GET /accounts/:id`. The header, attention, metrics, status, compliance and winnability are fields on the account, so they render at once. A 404 redirects to `/not-found` with `RedirectCommand`.
- Policies, messages and recommendations load with `PolicyApi.list(accountId)`, `MessageApi.list(accountId)` and `RecommendationApi.list(accountId)`; the id comes from `AccountStore`.
- Each block has its own skeleton, empty state and error state with Retry, so a failure in one block doesn't break the others.
- Moving from `/accounts/101` to `/accounts/102` reuses the same route injector, which is why every resource is driven by the `AccountStore.id` signal.

## Stores

| Store | Slice, scope | State | Derived | Mutations |
|---|---|---|---|---|
| `AuthStore` | entities/session, root | user (mock), role (signal, resets to underwriter on reload) | initials, canEdit | switchRole |
| `TaskStore` | entities/task, root (the header shows the open count everywhere; the work-queue table filters the same list) | items | counts, openTasks | complete (optimistic) |
| `WorkQueueTableStore` | features/work-queue, the block's `providers` | extends `TableState`: the filter, mirrored in `?wq-filter=` | filteredTasks, filterOptions with counts (in memory, from `TaskStore`) | `patch` (from `TableState`) |
| `LookupsStore` | entities/lookups, root | lookups, one request per session | — | — |
| `AccountsTableStore` | features/accounts-table, the block's `providers` | extends `TableState`: one state (filters, sort, page), mirrored in the URL | total, pageCount (from `TableState`) | `patch` (from `TableState`); reload after create (phase 5) |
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
