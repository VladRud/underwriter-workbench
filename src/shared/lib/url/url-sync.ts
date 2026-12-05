import { effect, inject, type Signal, untracked } from '@angular/core';
import { type ParamMap, Router } from '@angular/router';

import type { UrlParam } from './url-param';

type Values<S> = { [K in keyof S]: S[K] extends UrlParam<infer T> ? T : never };

/** Marks the navigations a sync makes, so it doesn't read its own writes back. */
const SYNC_MARK = 'urlSync';

/**
 * Mirrors a state in the URL, both ways: each field of `schema` under `<prefix>-<name>`, defaults left out,
 * other params kept. The state is read from the URL at once and on navigations the block didn't make
 * (a link, back/forward). The effects live as long as the caller's injector. Call it in an injection context.
 */
export function syncWithUrl<S extends Record<string, UrlParam<unknown>>>(
  state: Signal<Values<S>>,
  setState: (value: Values<S>) => void,
  prefix: string,
  schema: S,
): void {
  const router = inject(Router);
  const fields = Object.entries(schema).map(([name, param]) => ({
    name,
    param,
    key: `${prefix}-${name}`,
  }));
  const read = (query: ParamMap) =>
    Object.fromEntries(
      fields.map(({ name, param, key }) => [name, param.parse(query.get(key))]),
    ) as Values<S>;
  /**
   * The URL already says what the state says: each param, read and written back (so junk counts as the default),
   * equals what the state would write.
   */
  const inUrl = (query: ParamMap, value: Record<string, unknown>) =>
    fields.every(
      ({ name, param, key }) =>
        param.serialize(param.parse(query.get(key))) === param.serialize(value[name]),
    );

  setState(read(router.parseUrl(router.url).queryParamMap));

  // URL → state, for navigations the block didn't make; one that changed only other blocks' params is skipped.
  effect(() => {
    const navigation = router.lastSuccessfulNavigation();
    if (!navigation?.finalUrl || navigation.extras.state?.[SYNC_MARK] === prefix) return;
    const query = navigation.finalUrl.queryParamMap;
    untracked(() => {
      if (!inUrl(query, state())) setState(read(query));
    });
  });

  // State → URL, only when the URL says something else.
  effect(() => {
    const value: Record<string, unknown> = state();
    untracked(() => {
      if (inUrl(router.parseUrl(router.url).queryParamMap, value)) return;
      const queryParams = Object.fromEntries(
        fields.map(({ name, param, key }) => [key, param.serialize(value[name])]),
      );
      void router.navigate([], {
        queryParams,
        queryParamsHandling: 'merge',
        replaceUrl: true,
        // A filter or page change keeps the page where it is.
        scroll: 'manual',
        state: { [SYNC_MARK]: prefix },
      });
    });
  });
}
