import { computed, inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * One query param as state, so a block can keep its state in the URL without the page in between.
 * Reads the URL of the last finished navigation; writes with `replaceUrl` and leaves the default out of the URL.
 * Call it in an injection context.
 */
export function queryParamState<T extends string>(
  key: string,
  parse: (raw: string | null) => T,
  defaultValue: T,
) {
  const router = inject(Router);
  const value = computed(() =>
    parse(router.lastSuccessfulNavigation()?.finalUrl?.queryParamMap.get(key) ?? null),
  );
  return {
    value,
    set(next: T): void {
      void router.navigate([], {
        queryParams: { [key]: next === defaultValue ? null : next },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    },
  };
}
