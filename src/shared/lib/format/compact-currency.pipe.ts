import { Pipe, type PipeTransform } from '@angular/core';

const format = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** Dollars as `$8.1M`, `$875K`; a missing value as an em dash. */
export function compactCurrency(value: number | null | undefined): string {
  return value == null ? '—' : format.format(value);
}

/** `compactCurrency` for templates. */
@Pipe({ name: 'compactCurrency' })
export class CompactCurrencyPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return compactCurrency(value);
  }
}
