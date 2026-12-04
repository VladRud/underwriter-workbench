import { computed, inject, Injectable } from '@angular/core';

import { LookupsApi } from '../api/lookups.api';

/** The option lists (lines, brokers, …), loaded once per session and shared by every filter and form. */
@Injectable({ providedIn: 'root' })
export class LookupsStore {
  private readonly lookups = inject(LookupsApi).get();

  /** Lines of business; empty until loaded. */
  readonly lobs = computed(() => (this.lookups.hasValue() ? this.lookups.value().lobs : []));
}
