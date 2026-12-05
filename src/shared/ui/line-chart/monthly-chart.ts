import { shortMonth } from '@shared/lib';

import type { ChartPoint } from './line-chart';

/** A line chart's points and what a screen reader hears for it. */
export interface MonthlyChart {
  points: ChartPoint[];
  label: string;
}

/**
 * Monthly values (`YYYY-MM`) as chart points labelled "Mar", and the chart read out as
 * "<title>: Jan 30%, Feb 29%, …" with each value formatted by `format`.
 */
export function monthlyChart(
  title: string,
  months: readonly { month: string; value: number }[],
  format: (value: number) => string,
): MonthlyChart {
  const points = months.map(({ month, value }) => ({ label: shortMonth(month), value }));
  const read = points.map((point) => `${point.label} ${format(point.value)}`).join(', ');
  return { points, label: `${title}: ${read}` };
}
