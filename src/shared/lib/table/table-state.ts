import { computed, linkedSignal, type Signal, signal, type WritableSignal } from '@angular/core';
import { SortOrder } from '@shared/api';

/** A table's whole state as one object: its filters (named as the server names them, e.g. `name_like`), sort and page. */
export type TableQuery<F extends object, S extends string> = F & {
  /** `null` keeps the source's own order. */
  sort: S | null;
  order: SortOrder;
  page: number;
};

/** The filters that hold a list of values (checkbox filters). */
export type ListKey<F> = { [K in keyof F]: F[K] extends readonly unknown[] ? K : never }[keyof F];

/** The sort orders as a menu shows them. */
export const SORT_ORDERS = [
  { order: SortOrder.Asc, label: 'Ascending' },
  { order: SortOrder.Desc, label: 'Descending' },
] as const;

/**
 * The state of a table, the ways to change it, and its paging. Knows nothing about where the rows come from
 * or about the URL: the store that extends it says how many rows there are and may mirror the state with `syncWithUrl`.
 * The filters are the fields of the defaults given to the constructor; sort, order and page are added here.
 */
export abstract class TableState<F extends object, S extends string> {
  readonly pageSize: number = 10;
  /** The table's one state. Read-only from outside: change it with `patch`, `toggle` or `clearFilters`. */
  readonly state: Signal<TableQuery<F, S>>;

  /** Rows in the whole result, across pages; `undefined` while not known yet (e.g. the next page is loading). */
  protected abstract rowCount(): number | undefined;

  /** Keeps the last known count while it is unknown, so the pager doesn't jump while a page loads. */
  readonly total = linkedSignal<number | undefined, number>({
    source: () => this.rowCount(),
    computation: (count, previous) => count ?? previous?.value ?? 0,
  });
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize)));

  /** Whether any filter, the search included, differs from its default. */
  readonly filtersOn = computed(() => {
    const state: Record<string, unknown> = this.state();
    return Object.entries(this.filterDefaults).some(([key, initial]) => {
      const value = state[key];
      return Array.isArray(value) ? value.length > 0 : value !== initial;
    });
  });

  constructor(private readonly filterDefaults: F) {
    this.state = signal<TableQuery<F, S>>({
      ...filterDefaults,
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

  /** The given filters back to their defaults; all of them when none are given. */
  clearFilters(keys: readonly (keyof F)[] = Object.keys(this.filterDefaults) as (keyof F)[]): void {
    const defaults = Object.fromEntries(keys.map((key) => [key, this.filterDefaults[key]]));
    this.patch(defaults as Partial<TableQuery<F, S>>);
  }

  /** Whether a checkbox filter has `value` on. */
  isOn(key: ListKey<F>, value: string): boolean {
    return this.list(key).includes(value);
  }

  /** A checkbox filter: takes `value` out of the list under `key` if it is there, adds it otherwise. */
  toggle(key: ListKey<F>, value: string): void {
    const list = this.list(key);
    const next = list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
    this.patch({ [key]: next } as Partial<TableQuery<F, S>>);
  }

  private list(key: ListKey<F>): readonly string[] {
    return this.state()[key] as readonly string[];
  }
}
