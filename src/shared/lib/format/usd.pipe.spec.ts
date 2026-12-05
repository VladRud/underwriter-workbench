import { UsdPipe } from './usd.pipe';

describe('UsdPipe', () => {
  it('shows whole dollars with thousands separators', () => {
    expect(new UsdPipe().transform(1_020_000)).toBe('$1,020,000');
    expect(new UsdPipe().transform(64_829.83)).toBe('$64,830');
  });
});
