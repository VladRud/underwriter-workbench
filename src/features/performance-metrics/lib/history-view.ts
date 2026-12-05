import type { AccountHistoryPoint } from '@entities/account';
import { compactCurrency } from '@shared/lib';
import { monthlyChart } from '@shared/ui';

/** The View history (loss ratio) and View trend (premium) charts of an account. */
export function historyCharts(history: readonly AccountHistoryPoint[]) {
  return {
    lossRatio: monthlyChart(
      'Loss ratio by month',
      history.map(({ month, lossRatio }) => ({ month, value: lossRatio })),
      (value) => `${value}%`,
    ),
    premium: monthlyChart(
      'Premium by month',
      history.map(({ month, premium }) => ({ month, value: premium })),
      compactCurrency,
    ),
  };
}
