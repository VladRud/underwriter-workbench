import { signal } from '@angular/core';
import { SortOrder } from '@shared/api';

import { TableState } from './table-state';

class Table extends TableState<{ search: string; tags: string[] }, 'name', 'kind'> {
  readonly rows = signal<number | undefined>(25);
  constructor() {
    super({ search: '', tags: [] }, 'items');
  }
  protected rowCount(): number | undefined {
    return this.rows();
  }
  groups<T extends { kind: string }>(rows: T[]) {
    return this.inGroups(rows);
  }
}

describe('TableState', () => {
  it('starts from the filters with no sort on page 1, 10 rows a page', () => {
    const table = new Table();
    expect(table.state()).toEqual({
      search: '',
      tags: [],
      sort: null,
      order: SortOrder.Asc,
      group: null,
      page: 1,
    });
    expect(table.pageSize).toBe(10);
  });

  it('goes back to page 1 on any change but the page itself', () => {
    const table = new Table();
    table.patch({ page: 3 });
    expect(table.state().page).toBe(3);

    table.patch({ search: 'mari' });
    expect(table.state()).toMatchObject({ search: 'mari', page: 1 });

    table.patch({ page: 2 });
    table.patch({ sort: 'name', order: SortOrder.Desc });
    expect(table.state()).toMatchObject({ sort: 'name', order: SortOrder.Desc, page: 1 });
  });

  it('counts pages from the row count and keeps the last count while it is unknown', () => {
    const table = new Table();
    expect(table.pageCount()).toBe(3);

    table.rows.set(undefined);
    expect(table.total()).toBe(25);

    table.rows.set(0);
    expect(table.pageCount()).toBe(1);
  });

  it('toggles a value in a checkbox filter, back on page 1', () => {
    const table = new Table();
    table.patch({ page: 3 });
    table.toggle('tags', 'a');
    table.toggle('tags', 'b');
    expect(table.state()).toMatchObject({ tags: ['a', 'b'], page: 1 });
    table.toggle('tags', 'a');
    expect(table.state().tags).toEqual(['b']);
  });

  it('knows when a filter is on, the search included, and clears the given filters or all of them', () => {
    const table = new Table();
    expect(table.filtersOn()).toBe(false);

    table.patch({ search: 'mari' });
    expect(table.filtersOn()).toBe(true);
    table.toggle('tags', 'a');
    expect(table.isOn('tags', 'a')).toBe(true);

    table.patch({ sort: 'name' });
    table.clearFilters(['tags']);
    expect(table.state()).toMatchObject({ search: 'mari', tags: [] });

    table.clearFilters();
    expect(table.state()).toMatchObject({ search: '', tags: [], sort: 'name', page: 1 });
    expect(table.filtersOn()).toBe(false);
  });

  it('tells whether the given filters are on, apart from the others', () => {
    const table = new Table();
    table.patch({ search: 'mari' });
    expect(table.filtersOn()).toBe(true);
    expect(table.filtersOn(['tags'])).toBe(false);

    table.toggle('tags', 'a');
    expect(table.filtersOn(['tags'])).toBe(true);
    table.clearFilters(['tags']);
    expect(table.filtersOn(['tags'])).toBe(false);
    expect(table.filtersOn(['search'])).toBe(true);
  });

  it('says whether nothing matches the filters or there is nothing at all', () => {
    const table = new Table();
    expect(table.emptyText()).toBe('No items yet.');
    table.toggle('tags', 'a');
    expect(table.emptyText()).toBe('No items match the filters.');
  });

  it('groups the rows by the grouped field, groups by name and rows in order, back on page 1', () => {
    const table = new Table();
    const rows = [
      { id: 1, kind: 'b' },
      { id: 2, kind: 'a' },
      { id: 3, kind: 'b' },
    ];
    expect(table.groups(rows)).toEqual([{ name: null, rows }]);

    table.patch({ page: 2 });
    table.groupBy('kind');
    expect(table.state()).toMatchObject({ group: 'kind', page: 1 });
    expect(table.isGroupedBy('kind')).toBe(true);
    expect(table.groups(rows)).toEqual([
      { name: 'a', rows: [rows[1]] },
      { name: 'b', rows: [rows[0], rows[2]] },
    ]);
  });
});
