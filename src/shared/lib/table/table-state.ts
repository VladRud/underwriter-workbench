import { computed, linkedSignal, type Signal, signal, type WritableSignal } from '@angular/core';
import { SortOrder } from '@shared/api';

/** A table's whole state as one object: its filters (named as the server names them, e.g. `name_like`), sort, group and page. */
export type TableQuery<F extends object, S extends string, G extends string = never> = F & {
  /** `null` keeps the source's own order. */
  sort: S | null;
  order: SortOrder;
  /** The row field the rows are grouped by; `null` for no groups. */
  group: G | null;
  page: number;
};

/** The filters that hold a list of values (checkbox filters). */
export type ListKey<F> = { [K in keyof F]: F[K] extends readonly unknown[] ? K : never }[keyof F];

/** A checkbox filter as a section of the Filter menu: the filter, its heading and its values (with labels where they differ). */
export interface FilterSection<K extends string = string> {
  /** A checkbox filter of the table: `ListKey<Filters>`. */
  key: K;
  label: string;
  options: readonly string[];
  labels?: Readonly<Record<string, string>>;
}

/** The filter methods of a `TableState`, with plain string keys, for UI that works with any table (the Filter menu). */
export interface FilterControls {
  isOn(key: string, value: string): boolean;
  toggle(key: string, value: string): void;
  filtersOn(keys?: readonly string[]): boolean;
  clearFilters(keys?: readonly string[]): void;
}

/** A way to group the rows, as a Group menu shows it: the row field and its label. */
export interface GroupOption<K extends string = string> {
  key: K;
  label: string;
}

/** The group methods of a `TableState`, with plain string keys, for UI that works with any table (the Group menu). */
export interface GroupControls {
  isGroupedBy(key: string | null): boolean;
  groupBy(key: string | null): void;
}

/** Rows that share the grouped field's value; `name` is that value, `null` when the table isn't grouped. */
export interface RowGroup<T> {
  name: string | null;
  rows: T[];
}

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
export abstract class TableState<F extends object, S extends string, G extends string = never> {
  readonly pageSize: number = 10;
  /** The table's one state. Read-only from outside: change it with `patch`, `toggle`, `clearFilters` or `groupBy`. */
  readonly state: Signal<TableQuery<F, S, G>>;

  /** Rows in the whole result, across pages; `undefined` while not known yet (e.g. the next page is loading). */
  protected abstract rowCount(): number | undefined;

  /** Keeps the last known count while it is unknown, so the pager doesn't jump while a page loads. */
  readonly total = linkedSignal<number | undefined, number>({
    source: () => this.rowCount(),
    computation: (count, previous) => count ?? previous?.value ?? 0,
  });
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize)));

  /** The block's empty-state text: no rows under the filters, or none at all. */
  readonly emptyText = computed(() =>
    this.filtersOn() ? `No ${this.itemsName} match the filters.` : `No ${this.itemsName} yet.`,
  );

  /**
   * @param filterDefaults the filters and their defaults
   * @param itemsName what the rows are, for the empty-state text ("accounts")
   */
  constructor(
    private readonly filterDefaults: F,
    private readonly itemsName: string,
  ) {
    this.state = signal<TableQuery<F, S, G>>({
      ...filterDefaults,
      sort: null,
      order: SortOrder.Asc,
      group: null,
      page: 1,
    });
  }

  /** Changes part of the state. Any change but the page itself goes back to page 1: the old page may not exist any more. */
  patch(changes: Partial<TableQuery<F, S, G>>): void {
    // The one write: `state` is created writable and only typed read-only for everyone else.
    (this.state as WritableSignal<TableQuery<F, S, G>>).update((query) => ({
      ...query,
      page: 1,
      ...changes,
    }));
  }

  /** Whether any of the given filters differs from its default; all of them (the search included) when none are given. */
  filtersOn(keys: readonly (keyof F)[] = this.filterKeys()): boolean {
    const state = this.state();
    return keys.some((key) => {
      const value: unknown = state[key];
      return Array.isArray(value) ? value.length > 0 : value !== this.filterDefaults[key];
    });
  }

  /** The given filters back to their defaults; all of them when none are given. */
  clearFilters(keys: readonly (keyof F)[] = this.filterKeys()): void {
    const defaults = Object.fromEntries(keys.map((key) => [key, this.filterDefaults[key]]));
    this.patch(defaults as Partial<TableQuery<F, S, G>>);
  }

  /** Whether a checkbox filter has `value` on. */
  isOn(key: ListKey<F>, value: string): boolean {
    return this.list(key).includes(value);
  }

  /** A checkbox filter: takes `value` out of the list under `key` if it is there, adds it otherwise. */
  toggle(key: ListKey<F>, value: string): void {
    const list = this.list(key);
    const next = list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
    this.patch({ [key]: next } as Partial<TableQuery<F, S, G>>);
  }

  /** Whether the rows are grouped by `key`; `null` asks whether they aren't grouped. */
  isGroupedBy(key: G | null): boolean {
    return this.state().group === key;
  }

  /** Groups the rows by `key`, or stops grouping with `null`. */
  groupBy(key: G | null): void {
    this.patch({ group: key } as Partial<TableQuery<F, S, G>>);
  }

  /**
   * The rows in groups by the grouped field: groups by name (as a server sorting by the group first sends them),
   * rows in the order they come; one unnamed group when the table isn't grouped.
   */
  protected inGroups<T extends Record<G, unknown>>(rows: readonly T[]): RowGroup<T>[] {
    const key = this.state().group;
    if (key === null) return [{ name: null, rows: [...rows] }];
    const groups = new Map<string, T[]>();
    for (const row of rows) {
      const name = String(row[key]);
      const group = groups.get(name);
      if (group) group.push(row);
      else groups.set(name, [row]);
    }
    return [...groups]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, groupRows]) => ({ name, rows: groupRows }));
  }

  private filterKeys(): (keyof F)[] {
    return Object.keys(this.filterDefaults) as (keyof F)[];
  }

  private list(key: ListKey<F>): readonly string[] {
    return this.state()[key] as readonly string[];
  }
}
