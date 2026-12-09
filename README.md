# Underwriting Workbench

A dashboard and an account screen for an insurance underwriter, built with Angular 22 on a json-server mock API.

**🌐 Live demo: [underwriter-workbench.vercel.app](https://underwriter-workbench.vercel.app)**

## 🚀 Getting started

You need **Node 24**.

```bash
npm ci
npm run start:all   # the mock API on :3001 and the app on http://localhost:4200
```

```bash
npm test            # unit tests
npm run e2e         # end-to-end tests (start their own API and app)
npm run api:reset   # put the seed data back
```

> **Try the roles.** Open the avatar menu in the top right and switch to **Viewer**. Write actions are now off, and the policy and account forms send you to `/forbidden`. The role lives in memory, so a reload makes you an underwriter again; use in-app links, not a typed URL.
>
> **Try a rollback** (locally). Stop the mock API and press **Apply** on a recommendation. The button shows _Applied_ at once, then goes back and a toast explains that the change failed.

## 🎬 Demo

A 3-minute walkthrough of both screens: a new account found on page 2 of My accounts, then charts, recommendations, a reply, and editing and adding policies on an account.

[![Demo: the dashboard and an account, played at 2x](docs/demo/preview.webp)](https://underwriter-workbench.vercel.app/demo.mp4)

The preview above plays at 2x. **[▶ Watch the full video at normal speed (3 min)](https://underwriter-workbench.vercel.app/demo.mp4)**

## ✨ What it does

**📊 Dashboard**

- 📥 **Work Queue**: your tasks in three tabs; open the account or mark a task as completed
- 🎯 **Portfolio Goals**: loss ratio and retention on gauges, new business and GWP against their targets
- 🚀 **Quick Actions**: common work in one click
- 📰 **Market Intelligence**: market news, marked by importance
- 🗂️ **My Accounts**: search, filter, sort, group and page through accounts, or create a new one

**🏢 Account**

- 📈 **Performance Metrics**: winnability, loss ratio, premium growth and exposure, with history and trend charts
- 📄 **Policies**: policy cards; a click highlights the policy in the table
- ✅ **Status & Compliance**: the account's lifecycle and its document checklist
- 🧠 **Decision Support**: what raises and lowers winnability, and AI recommendations to apply
- 💬 **Communication**: messages with attachments, and inline replies
- 📋 **Policies table**: search, filter, group and totals; add, edit or delete a policy

**🌐 Across the app**

- 🔗 **State in the URL**: filters, sort, page, grouping and tabs survive a reload and can be shared as a link
- ⚡ **Instant changes**: an edit shows at once and is undone, with a toast, if the server refuses it
- 👤 **Roles**: switch between underwriter and viewer in the avatar menu; a viewer can't change anything
- ⏳ **Loading and errors**: every block has its own skeleton, empty message and error with Retry
- ⌨️ **Keyboard**: everything works with Tab, and the arrow keys move between table rows
- 📱 **Any screen**: desktop, tablet and phone

## 🧰 Tech stack

- 🅰️ **Angular 22**: standalone, zoneless, OnPush, `@if` / `@for` / `@defer`
- 📡 **Signals**: all state, with `httpResource` for reads
- 📝 **Signal Forms**: sync rules and a debounced async check
- 🔀 **RxJS 7.8**: only in the HTTP interceptors (cache, retry, errors)
- 🧭 **Angular Router**: lazy routes, a resolver, a role guard, state in query params
- 🎨 **spartan/ui + Tailwind CSS v4**: headless components, themed to the mockups
- 🧩 **Angular CDK**: overlays, menus, dialogs, keyboard focus in tables
- ✨ **Lucide icons** through `@ng-icons`
- 🗄️ **json-server 0.17**: the mock API
- ▲ **Vercel**: hosting for the app and the mock API
- 🟥 **Upstash Redis**: the mock API's data in production
- 🧪 **Vitest**: unit tests
- 🎭 **Playwright + axe-core**: e2e and accessibility tests
- 📏 **ESLint + Prettier**: with `eslint-plugin-boundaries` for the layer rules
- 🔷 **TypeScript 6**: strict, no `any`
- ⚙️ **GitHub Actions**: lint → test → build → e2e on every pull request

## 🏗️ Architecture

![Front-end architecture](docs/architecture/architecture.png)

<sub>Source: [`docs/architecture/architecture.html`](docs/architecture/architecture.html). In the code, _Entity Service_ is a store such as `AccountStore`, and _EntityApi_ is a service such as `AccountApi`.</sub>

**Simplified Feature-Sliced Design** instead of the `core/ shared/ features/` folders the assignment suggests. The layers are `app → pages → features → entities → shared`, and imports go one way only. That single rule says where code belongs and stops features from depending on each other. `eslint-plugin-boundaries` enforces it.

## 📡 State: Signals, not NgRx

NgRx would be overkill for two screens. Plain services holding signals are enough:

- shared services where data is shared, such as the session or the tasks;
- isolated ones scoped to a page or a block, which are destroyed with it.

Derived values such as counters and totals are `computed`. Table state is mirrored to the URL.

## 🔄 Data and errors

- **Last request wins:** `httpResource` cancels the previous request when its parameters change. This replaces `switchMap`.
- **Caching:** one interceptor shares identical GETs that are in flight (`shareReplay`), reuses an answer for 60 s, and clears the cache on any write.
- **Errors:** a GET is retried once, then the error becomes a friendly toast; every block has its own loading, empty and error states with Retry.
- **Writes are optimistic:** a change shows at once and is undone if the server refuses it.

## ☁️ Hosting

One Vercel project serves both halves from the same origin, so the app calls `/api` exactly as it does locally:

- **The app** is static files on Vercel's CDN, so the first page never waits for a server to wake up.
- **The mock API** is the same `mock-api/server.js`, run as a Vercel Function.
- **The data** lives in Upstash Redis, shared by every function instance. It goes back to the seed a day after the last change.
- **Deploys:** every merge to `main` goes to production, and every pull request gets a preview link. `main` only takes pull requests that passed CI.
- **Locally** nothing changes: the data is in `mock-api/db.json`, and the API waits 400 ms per request so the loading states can be seen (production has no delay).

## 📝 Forms: Signal Forms, not Reactive Forms

Reactive Forms are built on Observables. In an app where everything else is a signal they would need bridges (`toSignal`, `valueChanges` subscriptions), and a debounced async validator would have to be written by hand with RxJS. Signal Forms, Angular 22's signal-based forms API, avoid both:

- the form value is a plain signal;
- the rules sit in one schema next to the model;
- a debounced server check is built in (`validateHttp`).

Every point of the forms requirement is still met:

- sync rules;
- the policy-number uniqueness check with debounce;
- inline errors;
- Save disabled while the check runs;
- a saving state;
- optimistic save with rollback.

## 🧪 Tests and CI

- **121 unit tests** (Vitest) and **24 e2e tests** (Playwright with axe accessibility checks), including the happy path, rollback and the viewer role.
- GitHub Actions runs **lint → test → build → e2e** on every pull request.

## ♿ Accessibility and layout

- **Keyboard and screen readers:** everything is reachable by keyboard, arrow keys move between table rows, icon buttons have labels, and colour is never the only signal.
- **Screen sizes:** desktop, tablet and phone, and the page never scrolls sideways.

## ⚡ Performance

Lighthouse on the live demo, the median of three runs per page (mobile is Lighthouse's emulated slow 4G phone):

|            | Dashboard | Account |
| ---------- | --------- | ------- |
| 📱 Mobile  | **94**    | **94**  |
| 🖥️ Desktop | **100**   | **100** |

Accessibility and Best Practices score 100 on both pages.

- **Nothing jumps while loading:** every skeleton is as tall as the block it stands for, and the header keeps a slot for the open-tasks number (CLS 0–0.011).
- **A fast, stable first paint:** the styles load before the first paint, Inter is self-hosted and preloaded (no font swap), and hashed files are cached for a year.
- **The account page loads its data and its code at the same time:** a second resolver fetches the page's code while the account request runs.
- **A small first load:** only the shell, about 140 KB compressed; pages, blocks and dialogs load lazily.

|               | 📱 Mobile                                                              | 🖥️ Desktop                                                               |
| ------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Dashboard** | ![Lighthouse, dashboard, mobile](docs/lighthouse/dashboard-mobile.png) | ![Lighthouse, dashboard, desktop](docs/lighthouse/dashboard-desktop.png) |
| **Account**   | ![Lighthouse, account, mobile](docs/lighthouse/account-mobile.png)     | ![Lighthouse, account, desktop](docs/lighthouse/account-desktop.png)     |

## 🤖 How it was built with AI

Built with **Claude Code** as the coding agent. I set the direction, made the decisions and reviewed every step. The agent did the analysis, the code, the tests and the checks. The work followed a fixed loop:

1. **📋 Requirements first.** The assignment PDF and the mockups were turned into [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md), the source of truth for scope. Every later step was checked against it.
2. **🗄️ Data model.** The seed collections and every endpoint were designed before any UI ([`docs/DATA-MODEL.md`](docs/DATA-MODEL.md)), so the screens were built on a real API shape.
3. **🏗️ Architecture and decisions.** [`ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`FEATURES.md`](docs/FEATURES.md) and [`DECISIONS.md`](docs/DECISIONS.md) record the layers, the behaviour of every block, the decisions taken, and the questions left open for me rather than for the agent.
4. **🗺️ Roadmap.** [`ROADMAP.md`](docs/ROADMAP.md) splits the work into phases, each with a "done when" gate. It also lists what to cut first if time runs short.
5. **📏 Rules for the agent.** [`CLAUDE.md`](CLAUDE.md) holds the conventions the agent must follow (layers, signals, theming, tests), and project skills turn the routine into commands:
   - `verify`: lint, test, build and e2e before anything counts as done;
   - `fsd-slice`: scaffolds a new slice;
   - `spartan` and `angular-developer`: library and framework guidance.
6. **🧭 Docs drive every task.** Before each task the agent re-read the project docs, so that every change followed the agreed architecture rather than its own guess. Tasks for planning and implementation came straight from them: the phase in `ROADMAP.md`, the block's behaviour in `FEATURES.md`, the constraints in `ARCHITECTURE.md` and `DECISIONS.md`.
7. **🔁 One phase, one branch, one PR.** The agent implemented a phase and ran the checks, then I reviewed it; CI had to pass before merge.
8. **🔍 Independent reviews.** After each phase, separate sub-agents reviewed the work without seeing the main agent's conclusions:
   - architecture and patterns;
   - needless complexity;
   - test quality and test lifecycle;
   - the diff against the assignment.

   Each finding was checked against the code before it was fixed.

9. **📐 Measured, not eyeballed.** UI was compared with the SVG mockups by measuring geometry (sizes, gaps, radii, glyph heights). Pages were then screenshotted with Playwright and swept at six widths, with automatic checks for overlapping text, clipped text and sideways scrolling.
10. **📚 Current docs, not memory.** Angular 22 and spartan APIs were looked up in their current docs before use, rather than written from what the model remembered.

## 📌 Status

**✅ Done:** everything the assignment requires, including the [hosted demo](https://underwriter-workbench.vercel.app). Both screens, query-param state, lazy routes, the resolver and guard, interceptors, caching, optimistic writes with rollback, forms with async validation, charts, keyboard access, a responsive layout, unit and e2e tests, CI, and deploys on merge.

**⚖️ Trade-offs and known gaps**

- **Shared demo data:** everyone who opens the demo edits the same data, and two changes saved at the same moment can lose one of them. The data goes back to the seed a day after the last change.
- **No real authentication:** the token is a mock and the role is an in-memory switch, so a reload makes you an underwriter again. Keeping the role in localStorage was considered and rejected for the demo.
- **Signal Forms instead of Reactive Forms:** a deliberate choice; see [Forms](#-forms-signal-forms-not-reactive-forms).
- **Small differences from the mockups:**
  - the score pill is 4px narrower;
  - the trend labels sit 2px lower;
  - the gauge value stays dark on yellow and green, for contrast;
  - policy cards form an even grid, not the mockup's strip of cards of different widths.
- **Caching:** the cache keys on the URL only, which is enough for a single-user mock API; a real one would also clear it when the user changes.

**🔭 Next steps**

1. Real authentication (OIDC) with roles from the token, and the cache cleared when the user signs out.
2. A real backend in place of json-server, with server-side validation of every rule the forms check.
3. Virtual scrolling for long tables, and server-side search across all accounts.
4. Visual regression tests on the measured layouts, and error monitoring in production.
