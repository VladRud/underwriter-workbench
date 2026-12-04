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
│   ├── dashboard/   dashboard.routes.ts (providers: AccountsListStore; children: new-account)
│   │                dashboard.page.ts
│   ├── account/     account.routes.ts (providers: AccountStore, PolicyStore, MessageStore,
│   │                RecommendationStore; children: policies/new, policies/:policyId/edit + roleGuard)
│   │                account.resolver.ts, account.page.ts
│   └── not-found/  forbidden/  coming-soon/
├── features/
│   ├── header/            ui/ header, account-search, user-menu
│   ├── main-nav/          ui/main-nav, model/nav-items
│   ├── work-queue/  portfolio-goals/  quick-actions/  market-intelligence/
│   ├── accounts-table/    ui/ table, toolbar · model/accounts-list.store · lib/ accounts-query, group-rows
│   ├── create-account/    ui/create-account-dialog · model/account.schema
│   ├── account-header/  needs-attention/  performance-metrics/  policy-cards/  account-status/
│   ├── decision-support/  ui/ decision-support, winnability-panel, recommendations
│   ├── communication/     ui/ communication, message-card, reply-form · lib/filter-messages
│   ├── policies-table/    ui/ policies-table, policies-toolbar, delete-policy-dialog
│   └── policy-form/       ui/policy-form-dialog · model/policy.schema
├── entities/
│   ├── session/      api/auth.interceptor · model/auth.store (root) · lib/role.guard
│   ├── task/         api/task.api · model/work-queue.store (root)
│   ├── lookups/      model/lookups.store (root)
│   ├── account/      api/account.api · model/account.store · ui/ appetite-badge, winnability-dots
│   ├── policy/       api/policy.api · model/policy.store · ui/policy-status · lib/rate-change
│   ├── message/      api · model/message.store
│   ├── recommendation/ api · model/recommendation.store
│   └── goal/  news/  api/goal.api, api/news.api · model (types)
└── shared/
    ├── api/     API_URL, ApiError + mapHttpError, error.interceptor, list-params, SKIP_ERROR_TOAST
    ├── ui/      helm/*, data-table, table-pagination, faceted-filter, block-state,
    │            charts (line-chart, bar-list), target-gauge, target-progress, stepper, status-dot
    ├── lib/     optimistic, aggregate, date, toast.service, pipes/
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

`?wq=pending&q=marine&status=Active,Pending&appetite=HIGH&lob=…&sort=renewalDate&order=asc&group=status&page=2&size=10`

Each block owns its own params; the page only composes the blocks.

1. A block reads and writes a param through `queryParamState(key, parse, default)` from `@shared/lib`. It reads the URL of the last finished navigation and writes with `queryParamsHandling: 'merge'` and `replaceUrl: true`, so the blocks never overwrite each other's params.
2. Work queue: `?wq=`.
3. My accounts: `features/accounts-table/lib/accounts-query.ts` parses its params into an `AccountsQuery` and drops invalid values. `AccountsListStore` reads the query; its `httpResource` refetches on change and cancels the stale request.

The search text goes into the URL immediately, but the request uses `debounced(q, 300)`. Default values are not written to the URL.

### Account page

- `accountResolver` loads only `GET /accounts/:id`. The header, attention, metrics, status, compliance and winnability are fields on the account, so they render at once. A 404 redirects to `/not-found` with `RedirectCommand`.
- Policies, messages and recommendations load with `PolicyApi.list(accountId)`, `MessageApi.list(accountId)` and `RecommendationApi.list(accountId)`; the id comes from `AccountStore`.
- Each block has its own skeleton, empty state and error state with Retry, so a failure in one block doesn't break the others.
- Moving from `/accounts/101` to `/accounts/102` reuses the same route injector, which is why every resource is driven by the `AccountStore.id` signal.

## Stores

| Store | Slice, scope | State | Derived | Mutations |
|---|---|---|---|---|
| `AuthStore` | entities/session, root | user (mock), role (signal, resets to underwriter on reload) | initials, canEdit | switchRole |
| `WorkQueueStore` | entities/task, root (the header shows the open-task count everywhere) | items | counts, openTasks | complete (optimistic) |
| `LookupsStore` | entities/lookups, root | lookups, one request per session | — | — |
| `AccountsListStore` | features/accounts-table, `/dashboard` route | query, list resource | items (linkedSignal), total (`X-Total-Count`), pageCount, isEmpty, groups | create + reload |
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
