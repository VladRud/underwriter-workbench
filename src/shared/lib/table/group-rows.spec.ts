import { groupRows } from './group-rows';

describe('groupRows', () => {
  const rows = [
    { id: 1, kind: 'b' },
    { id: 2, kind: 'a' },
    { id: 3, kind: 'b' },
  ];
  const options = [{ key: 'kind' as const, label: 'Kind', labels: { a: 'Alpha' } }];

  it('keeps all rows in one unnamed group when not grouped', () => {
    expect(groupRows(rows, null, options)).toEqual([{ value: null, label: null, rows }]);
  });

  it('groups by the field in the order the groups first come, with the option labels', () => {
    expect(groupRows(rows, 'kind', options)).toEqual([
      { value: 'b', label: 'b', rows: [rows[0], rows[2]] },
      { value: 'a', label: 'Alpha', rows: [rows[1]] },
    ]);
  });
});
