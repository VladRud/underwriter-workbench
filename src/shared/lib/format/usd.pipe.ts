import { Pipe, type PipeTransform } from '@angular/core';

const format = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/** Whole dollars, as `$625,000`. */
@Pipe({ name: 'usd' })
export class UsdPipe implements PipeTransform {
  transform(value: number): string {
    return format.format(value);
  }
}
