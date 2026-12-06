---
name: fsd-slice
description: Scaffold a new slice (feature, entity or page) in this repo's simplified FSD structure with index.ts, the right segments, a store or resource, and a spec. Use whenever you create a new folder under src/pages, src/features or src/entities.
---

# Create an FSD slice

1. **Pick the layer** using `docs/ARCHITECTURE.md`:
   - on-screen block or form → `features/<name>`;
   - business data that two or more features need → `entities/<name>`;
   - a route → `pages/<name>` (the page component only; the route itself, its children, guards and resolvers go in `src/app/app.routes.ts`).
   If the new code would import from a sibling slice, it belongs one layer lower.

2. **Create only the segments you need:**
   - `ui/` for components (standalone, OnPush by default, `input()` / `output()`, `@if` / `@for … track`);
   - `model/` for the store (`@Injectable()` with **no** `providedIn`), the types, and the form schema;
   - `api/` for the `XxxApi` class (`@Injectable({ providedIn: 'root' })`): methods that build `httpResource`s and return mutation Observables (HTTP only: no state, no toasts). Account-scoped methods take `accountId` as a required parameter;
   - `lib/` for pure functions.

3. **Write `index.ts`** that exports only what other layers use. Never import another slice's internals.

4. **Register providers in the right place:**
   - a route-scoped store goes into the `providers` of the page component;
   - root is allowed only for the stores listed in CLAUDE.md;

5. **Data:**
   - reads use `httpResource`;
   - derived values use `computed` / `linkedSignal`;
   - writes go through `optimistic()` from `@shared/lib`;
   - no `.subscribe()`.

6. **UI:**
   - use helm components from `@spartan-ng/helm/*` and own primitives from `@shared/ui`;
   - render loading, empty and error states with `block-state`;
   - give icon buttons an `aria-label`.

7. **Add a spec** next to the logic you wrote: store or `lib`, not markup.

8. **Run the `verify` skill.**
