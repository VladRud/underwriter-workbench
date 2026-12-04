import { CompactCurrencyPipe } from './compact-currency.pipe';

describe('CompactCurrencyPipe', () => {
  const pipe = new CompactCurrencyPipe();

  it('shortens dollars to K and M with at most one decimal', () => {
    expect(pipe.transform(8_100_000)).toBe('$8.1M');
    expect(pipe.transform(12_000_000)).toBe('$12M');
    expect(pipe.transform(875_000)).toBe('$875K');
    expect(pipe.transform(950)).toBe('$950');
  });

  it('shows an em dash for a missing value', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
  });
});
