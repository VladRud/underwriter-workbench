# Requirements

A condensed restatement of the assignment, used as the scope contract. Mockups are in `docs/mockups/`.

## Screens

**Dashboard**
- Navigation bar with the Dashboard tab active.
- Work Queue: tabs and a table.
- Portfolio Goals: progress indicators.
- Quick Actions: buttons.
- Market Intelligence: news items.
- My Accounts: a table with filters, triage, statuses and colours.

**Account**
- Header with the account name and general info.
- Blocks:
  - Performance Metrics;
  - Policies;
  - Account Status & Compliance;
  - Winnability (graphs and recommendations);
  - Communication (messages, attachments, replies);
  - Policies table at the bottom.

## Required Angular features

**A. Project and architecture**
- Angular 17+, standalone components, `@if` / `@for` / `@switch`.
- Strict TypeScript and ESLint, with a meaningful folder structure. The assignment suggests `core/ shared/ features/`; we use the simplified FSD described in `ARCHITECTURE.md` and explain why in the README.
- Lazy routes for Dashboard and Account.
- Query params hold the dashboard filters, sort and pagination, and the state survives a reload.
- A resolver for account detail.
- A `CanActivate` guard for a mock role (underwriter / viewer).

**B. Data layer**
- Data comes from a mock API (json-server). No hard-coded arrays in components.
- HttpClient with an interceptor that adds a mock `Authorization` header and handles errors centrally, turning them into friendly toasts.
- Cancellation (last request wins) and caching or deduplication. The assignment names `switchMap` and `shareReplay`; we meet the same requirements with signal APIs and explain the mapping in the README.
- Error, loading and empty states: skeletons, spinners, toasts.
- Prefer `takeUntilDestroyed()` for any subscription in a component. We have none.

**C. State**
- Signals or NgRx; explain the choice in the README.
- Derived state (counters, totals) without manual recalculation.
- No implicit global state; state is scoped per feature.

**D. Forms**
- Editable blocks use forms: add and edit a policy. The assignment says Reactive Forms; we use Signal Forms, see `DECISIONS.md`.
- Validation:
  - sync validators;
  - one async validator: policy number uniqueness, checked through `GET /policies/check-unique` with debounce.
- Error UX:
  - inline messages;
  - disabled states;
  - loading on submit;
  - an optimistic update with rollback on failure.

**E. UI/UX and a11y**
- Responsive for desktop and tablet.
- Keyboard navigation and `aria-label`s.
- Tables: `track`, sticky headers, highlighted active row, focus management.
- Angular Material/CDK is optional and should be used selectively (tables, dialogs, menus); no ready-made admin themes. We use Spartan on the CDK, see `DECISIONS.md` 003.

**F. Charts**
- Simple charts for Performance and Winnability. Data comes from the API and is aggregated on the client.

**G. Tests**
- 6–10 or more unit tests (components, services, pipes); Angular Testing Library is welcome.
- At least one e2e happy path.
- Test scripts in `package.json`, all passing.

**H. Tooling and CI**
- Scripts: `start`, `start:api`, `build`, `lint`, `test`, `e2e`.
- GitHub Actions runs lint, test and build on every PR.

**Hosting**
- The app is deployed publicly, and the URL is in the README.

## Submission

Timebox: 8–12 hours over 2–3 days. Prioritise the required features and note the trade-offs in the README.

- A link to the deployed app and a link to the GitHub repo.
- A README covering:
  - the tech stack and Angular version;
  - how to run the API and the app;
  - the state management choice and why;
  - the fetching, caching and error strategy;
  - which AI tools were used and where;
  - what is done, what is not done, and the next steps.
- Optional: a 2–4 minute Loom.

## Rubric (100 points)

| Area | Points |
|---|---|
| Architecture & modularity | 20 |
| Data layer & RxJS | 20 |
| Forms & validation | 15 |
| UI/UX & a11y | 15 |
| Code quality (TS, lint, structure) | 15 |
| Testing (unit + e2e) | 10 |
| CI / DevEx / polish | 5 |

Acceptance criteria:
- the screens match the mockups;
- tabs, filters and sorting work;
- query params stay in sync with the state;
- the resolver, guard and interceptor are in place;
- derived state, no leaks;
- forms have async validation and optimistic updates;
- lint, tests and CI pass;
- the README is clear, and commits are meaningful;
- DI is clean, and focus and keyboard behaviour are correct.
