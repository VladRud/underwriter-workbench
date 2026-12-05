import { computed, inject, Injectable } from '@angular/core';

import { LookupsApi } from '../api/lookups.api';

/** The option lists (lines, brokers, …), loaded once per session and shared by every filter and form. */
@Injectable({ providedIn: 'root' })
export class LookupsStore {
  private readonly lookups = inject(LookupsApi).get();

  /** Lines of business; empty until loaded, like the lists below. */
  readonly lobs = computed(() => (this.lookups.hasValue() ? this.lookups.value().lobs : []));
  readonly segments = computed(() =>
    this.lookups.hasValue() ? this.lookups.value().segments : [],
  );
  readonly brokers = computed(() => (this.lookups.hasValue() ? this.lookups.value().brokers : []));
}
