import type { WinnabilityInsights } from '@entities/account';
import { type Bar, type MonthlyChart, monthlyChart } from '@shared/ui';

/** The score trend as a chart by month. */
export function trendChart(trend: WinnabilityInsights['trend']): MonthlyChart {
  return monthlyChart(
    'Winnability trend',
    trend.map(({ month, score }) => ({ month, value: score })),
    (value) => `${value}%`,
  );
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
