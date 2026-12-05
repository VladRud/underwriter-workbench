import type { WinnabilityInsights } from '@entities/account';
import { shortMonth } from '@shared/lib';
import type { Bar, ChartPoint } from '@shared/ui';

/** The score trend as chart points labelled by month ("Mar"). */
export function trendPoints(trend: WinnabilityInsights['trend']): ChartPoint[] {
  return trend.map(({ month, score }) => ({ label: shortMonth(month), value: score }));
}

/** What a screen reader hears for the trend chart: "Winnability trend: Jan 71%, Feb 74%, …". */
export function trendLabel(points: readonly ChartPoint[]): string {
  return `Winnability trend: ${points.map((point) => `${point.label} ${point.value}%`).join(', ')}`;
}

/** The account's score against the market average and the top competitor. */
export function positionBars(score: number, { market, topCompetitor }: WinnabilityInsights): Bar[] {
  return [
    { label: 'Your score', value: score },
    { label: 'Market Avg', value: market, muted: true },
    { label: 'Top competitor', value: topCompetitor, muted: true },
  ].map((bar) => ({ ...bar, valueLabel: `${bar.value}%` }));
}

/**
 * The factors that raise and that lower the score as bars, each list strongest first, with a signed label ("+28%").
 * Bar lengths are relative to the strongest factor of either kind.
 */
export function factorBars(factors: WinnabilityInsights['factors']): {
  raising: Bar[];
  lowering: Bar[];
} {
  const strongest = Math.max(1, ...factors.map((factor) => Math.abs(factor.impact)));
  const bars = [...factors]
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
    .map(({ label, impact }) => ({
      impact,
      bar: {
        label,
        value: (Math.abs(impact) / strongest) * 100,
        valueLabel: `${impact > 0 ? '+' : ''}${impact}%`,
      },
    }));
  return {
    raising: bars.filter(({ impact }) => impact > 0).map(({ bar }) => bar),
    lowering: bars.filter(({ impact }) => impact < 0).map(({ bar }) => bar),
  };
}
