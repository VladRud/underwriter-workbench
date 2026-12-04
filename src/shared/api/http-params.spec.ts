import { toHttpParams } from './http-params';

describe('toHttpParams', () => {
  it('drops undefined, null, empty strings and empty arrays', () => {
    expect(
      toHttpParams({ a: undefined, b: null, c: '', d: [], e: 'x', f: 0, g: false, h: ['A', 'B'] }),
    ).toEqual({ e: 'x', f: 0, g: false, h: ['A', 'B'] });
  });
});
