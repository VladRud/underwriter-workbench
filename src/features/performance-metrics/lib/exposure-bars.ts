import { exposureByLine, type Policy } from '@entities/policy';
import type { Bar } from '@shared/ui';

const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });

/** Each line's share of the premium as a bar, biggest first ("Marine Cargo: 54.3%"). */
export function exposureBars(policies: readonly Policy[]): Bar[] {
  return exposureByLine(policies).map(({ lob, share }) => ({
    label: lob,
    value: share,
    valueLabel: percent.format(share / 100),
  }));
}
