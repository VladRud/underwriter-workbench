import { signal } from '@angular/core';
import { SortOrder } from '@shared/api';

import { TableState } from './table-state';

class Table extends TableState<{ search: string }, 'name'> {
  readonly rows = signal<number | undefined>(25);
  constructor() {
    super({ search: '' });
  }
  protected rowCount(): number | undefined {
    return this.rows();
  }
}

describe('TableState', () => {
  it('starts from the filters with no sort on page 1, 10 rows a page', () => {
    const table = new Table();
    expect(table.state()).toEqual({ search: '', sort: null, order: SortOrder.Asc, page: 1 });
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
});
