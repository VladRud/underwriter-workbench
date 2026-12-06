# Underwriting Workbench

A dashboard and an account screen for an insurance underwriter, built with Angular 22 on a json-server mock API.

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
> **Try a rollback.** Stop the mock API and press **Apply** on a recommendation. The button shows _Applied_ at once, then goes back and a toast explains that the change failed.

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

- **121 unit tests** (Vitest) and **23 e2e tests** (Playwright with axe accessibility checks), including the happy path, rollback and the viewer role.
- GitHub Actions runs **lint → test → build → e2e** on every pull request.

## ♿ Accessibility and layout

- **Keyboard and screen readers:** everything is reachable by keyboard, arrow keys move between table rows, icon buttons have labels, and colour is never the only signal.
- **Screen sizes:** desktop, tablet and phone, and the page never scrolls sideways.
