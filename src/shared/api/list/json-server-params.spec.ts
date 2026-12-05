import { jsonServerParams, SortOrder } from './json-server-params';

describe('jsonServerParams', () => {
  it('sends sort and paging as json-server names them, and drops empty filters', () => {
    const query = { sort: 'name', order: SortOrder.Desc, page: 2, pageSize: 10, name_like: ' a ' };
    expect(jsonServerParams(query)).toEqual({
      name_like: 'a',
      _sort: 'name',
      _order: 'desc',
      _page: 2,
      _limit: 10,
    });
    expect(jsonServerParams({ order: SortOrder.Desc })).toEqual({});
  });

  it('sorts by the group first, then by the sort field', () => {
    expect(jsonServerParams({ group: 'status' })).toEqual({ _sort: 'status', _order: 'asc' });
    expect(jsonServerParams({ group: 'status', sort: 'name', order: SortOrder.Desc })).toEqual({
      _sort: 'status,name',
      _order: 'asc,desc',
    });
  });
});
