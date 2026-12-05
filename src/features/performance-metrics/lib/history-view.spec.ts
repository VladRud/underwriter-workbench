import { historyCharts } from './history-view';

describe('historyCharts', () => {
  it('builds the loss ratio and premium charts, premium read out as compact dollars', () => {
    const charts = historyCharts([
      { month: '2025-01', lossRatio: 30, premium: 100 },
      { month: '2025-02', lossRatio: 28, premium: 120 },
    ]);
    expect(charts.lossRatio.label).toBe('Loss ratio by month: Jan 30%, Feb 28%');
    expect(charts.premium.points.map((point) => point.value)).toEqual([100, 120]);
    expect(charts.premium.label).toBe('Premium by month: Jan $100, Feb $120');
  });
});
