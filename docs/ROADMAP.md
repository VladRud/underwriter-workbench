# Roadmap (12 h)

CI comes first, so that infrastructure surprises show up in hour one; the Vercel deploy waits until the API hosting question is settled. Each phase is merged as one PR.

| # | Phase | Time | Done when |
|---|---|---|---|
| 0 | Scaffold: `ng new` (22), Tailwind v4, `spartan init` + theme, ESLint + boundaries, Prettier, Vitest, Playwright, CI | 1 h | **Gate: CI is green** |
| 1 | Mock API and models: `seed.json`, `server.js`, entity types, `*.api.ts` | 1 h | every endpoint in `DATA-MODEL.md` answers |
| 2a | App core: interceptors, `ApiError`, toasts, `AuthStore` + `roleGuard`, routes with page stubs, system pages, their unit tests | 0.5 h | requests carry the auth header; errors show a toast; the guard sends a viewer to `/forbidden` |
| 2b | Shell UI: header (greeting, search, role menu), main-nav, minimal `TaskStore` | 0.5 h | role switch works; the nav leads to every page |
| 3a | Dashboard blocks: layout, work-queue (tab in `?wq-filter=`), portfolio goals, quick actions, market intelligence, `block-state` | 1 h | every block shows data, loading and error with Retry |
| 3b-1 | My accounts: `appPill`, URL query + `AccountsTableStore`, the table (all columns, levels), search, sort, pagination | 1 h | search, sort and page survive a reload |
| 3b-2 | My accounts: `LookupsStore`, Filter (status, appetite, line) in the URL. Group moved to phase 5 | 0.5 h | filters survive a reload |
| 4 | Account (read): resolver, header, metrics, cards, status, decision support, communication (read), policies table | 2 h | **Gate: both screens show data** |
| 5 | Forms and mutations: policy form (sync + async validation, optimistic), create-account, Apply, Reply, Delete, Mark as completed. Also the View history and View trend dialogs, and Group in all three tables (My accounts, Communication, policies) through `TableState` | 2.5 h | rollback demo works with `X-Mock-Fail`; groups and the dialogs work |
| 6 | Tests: 12 unit spec files and the e2e happy path with axe | 1.5 h | `npm test` and `npm run e2e` are green |
| 6b | Gaps against the assignment PDF: a GET cache with in-flight sharing (`cacheInterceptor`, `shareReplay`), arrow keys and Enter on the rows of every table (`appRovingRows` over the CDK `FocusKeyManager`), a sticky header on the policies table, an outlined focused row | 1 h | `npm test` and `npm run e2e` are green; going back to the dashboard makes no list request |
| 7 | Polish: base theme towards the mockups (helm theming, tokens), Vercel deploy, responsive layout, a11y pass, README, Loom, checklist | 1 h | **Gate: submission checklist closed** |

## Cut in this order if behind
1. Group in all three tables; the View history and View trend dialogs (both in phase 5).
2. Header search.
3. TTL cache for list pages.
4. `canDeactivate` and the second e2e test (rollback).
5. Delete policy (Apply and Reply already show rollback).
6. The create-account form (keep the button and list the form under Next steps in the README).

Never cut: query params, the resolver, the guard, the interceptor, the policy form with its async validator, one optimistic update, 6 unit tests plus one e2e test, CI and deploy.

## Unit test plan

1. `levels` (loss ratio tone against the target, null; winnability levels)
2. `optimistic.service` (show at once, take back only the refused change, delete waits)
3. `compact-currency.pipe`, `usd.pipe`
4. `policy-totals`, `exposure-bars`, `group-rows` (sums, weighted loss ratio, shares, groups)
5. `table-state` / `url-sync` (page reset on patch; URL read at start, written on change, other params kept, own writes not read back)
6. `policy.schema` (debounce, notUnique, network error → null, dateOrder, dates optional while pending)
7. `policy-form-dialog` (excludeId on edit; Save disabled while the number check is pending; a missing policy)
8. `error.interceptor` (500 → toast + kind, SKIP_ERROR_TOAST, retry only for GET)
9. `auth.interceptor` + `role.guard`
10. `accounts-table.store` (cancellation, search debounce, statuses, X-Total-Count, group, reload after create)
11. `policy.store` (optimistic add → 500 → rollback; totals)
12. `work-queue-table.store` (filter from the URL, counts per filter)
13. Dialog routes: `routeDialogCloser` (parent of a multi-segment path, query kept), `delete-policy-dialog`, `create-account-dialog` (toast and close; stays open on a refusal; no navigation after the user left)

E2E happy path (`e2e/happy-path.spec.ts`; the other specs cover edit, delete, rollback, reply, viewer, new account, groups):
- search "Bright Path" (account 112, which no other spec counts), then check that `acc-name_like=` is in the URL;
- reload and check that the filter is kept;
- open the account and add a policy with a duplicate number, then check the inline error;
- fix the number and save, then check the new row and the TOTAL;
- run axe on both pages.

## Submission checklist
- [ ] `npm ci && npm run lint && npm test && npm run build && npm run e2e` pass on a clean clone.
- [ ] CI is green on the last PR.
- [ ] The live demo works in an incognito window, the API answers, and the deep link `/accounts/103` works.
- [ ] Filters in the URL survive a reload in production.
- [ ] After switching to viewer, opening the policy form (Add policy or `/accounts/103/policies/new` via in-app navigation) lands on `/forbidden`.
- [ ] Every page can be used with Tab, and focus is always visible.
- [ ] At 768 px the page itself doesn't scroll sideways.
- [ ] No `any`, no `console.log`, no Cyrillic; commits are in English.
- [ ] The README is complete, with the sections required in `REQUIREMENTS.md`.
- [ ] Loom, 2–4 min: filters and URL, async validation, rollback, role switch, CI.
