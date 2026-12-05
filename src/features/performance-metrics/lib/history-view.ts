import type { AccountHistoryPoint } from '@entities/account';
import { CompactCurrencyPipe, shortMonth } from '@shared/lib';
import type { ChartPoint } from '@shared/ui';

/** One measure of the account's monthly history as chart points labelled by month ("Mar"). */
export function historyPoints(
  history: readonly AccountHistoryPoint[],
  measure: 'lossRatio' | 'premium',
): ChartPoint[] {
  return history.map((point) => ({ label: shortMonth(point.month), value: point[measure] }));
}

/** What a screen reader hears for a history chart: "Loss ratio by month: Jan 30%, Feb 29%, …". */
export function historyLabel(
  title: string,
  points: readonly ChartPoint[],
  format: (value: number) => string,
): string {
  return `${title} by month: ${points.map((point) => `${point.label} ${format(point.value)}`).join(', ')}`;
}

const compactCurrency = new CompactCurrencyPipe();

/** The View history (loss ratio) and View trend (premium) charts of an account, each with what a screen reader hears. */
export function historyCharts(history: readonly AccountHistoryPoint[]) {
  const lossRatio = historyPoints(history, 'lossRatio');
  const premium = historyPoints(history, 'premium');
  return {
    lossRatio: { points: lossRatio, label: historyLabel('Loss ratio', lossRatio, (v) => `${v}%`) },
    premium: {
      points: premium,
      label: historyLabel('Premium', premium, (v) => compactCurrency.transform(v)),
    },
  };
}
