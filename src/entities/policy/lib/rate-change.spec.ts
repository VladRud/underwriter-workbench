import { isSteepRateChange, rateChange } from './rate-change';

describe('rate change', () => {
  it('compares renewal with expiring premium, and has none with nothing expiring', () => {
    expect(rateChange(110, 100)).toBeCloseTo(10);
    expect(rateChange(75_000, 0)).toBeNull();
  });

  it('flags a rate change above 5% as steep', () => {
    expect(isSteepRateChange(5)).toBe(false);
    expect(isSteepRateChange(6.1)).toBe(true);
    expect(isSteepRateChange(null)).toBe(false);
  });
});
