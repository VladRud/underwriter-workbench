import type { Policy } from '@entities/policy';
import type { Bar } from '@shared/ui';

const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });

/** Each line's share of the policies' premium as a bar, biggest first ("Marine Cargo: 54.3%"). */
export function exposureBars(policies: readonly Policy[]): Bar[] {
  const total = policies.reduce((sum, { premium }) => sum + premium, 0);
  if (total === 0) return [];
  const byLine = new Map<string, number>();
  for (const { lob, premium } of policies) byLine.set(lob, (byLine.get(lob) ?? 0) + premium);
  return [...byLine]
    .map(([lob, premium]) => ({ lob, share: (premium / total) * 100 }))
    .sort((a, b) => b.share - a.share)
    .map(({ lob, share }) => ({
      label: lob,
      value: share,
      valueLabel: percent.format(share / 100),
    }));
}
