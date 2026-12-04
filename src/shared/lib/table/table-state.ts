import { computed, linkedSignal, type Signal, signal, type WritableSignal } from '@angular/core';
import { SortOrder } from '@shared/api';

/** A table's whole state as one object: its filters (named as the server names them, e.g. `name_like`), sort and page. */
export type TableQuery<F extends object, S extends string> = F & {
  /** `null` keeps the source's own order. */
  sort: S | null;
  order: SortOrder;
  page: number;
};

/** The sort orders as a menu shows them. */
export const SORT_ORDERS = [
  { order: SortOrder.Asc, label: 'Ascending' },
  { order: SortOrder.Desc, label: 'Descending' },
] as const;

/**
 * The state of a table, the one way to change it, and its paging. Knows nothing about where the rows come from
 * or about the URL: the store that extends it says how many rows there are and may mirror the state with `syncWithUrl`.
 */
export abstract class TableState<F extends object, S extends string> {
  readonly pageSize: number = 10;
  /** The table's one state. Read-only from outside: `patch` is the only way to change it. */
  readonly state: Signal<TableQuery<F, S>>;

  /** Rows in the whole result, across pages; `undefined` while not known yet (e.g. the next page is loading). */
  protected abstract rowCount(): number | undefined;

  /** Keeps the last known count while it is unknown, so the pager doesn't jump while a page loads. */
  readonly total = linkedSignal<number | undefined, number>({
    source: () => this.rowCount(),
    computation: (count, previous) => count ?? previous?.value ?? 0,
  });
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize)));

  constructor(filters: F) {
    this.state = signal<TableQuery<F, S>>({
      ...filters,
      sort: null,
      order: SortOrder.Asc,
      page: 1,
    });
  }

  /** Changes part of the state. Any change but the page itself goes back to page 1: the old page may not exist any more. */
  patch(changes: Partial<TableQuery<F, S>>): void {
    // The one write: `state` is created writable and only typed read-only for everyone else.
    (this.state as WritableSignal<TableQuery<F, S>>).update((query) => ({
      ...query,
      page: 1,
      ...changes,
    }));
  }
}
