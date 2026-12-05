import { historyCharts, historyLabel, historyPoints } from './history-view';

describe('history view', () => {
  const history = [
    { month: '2025-01', lossRatio: 30, premium: 100 },
    { month: '2025-02', lossRatio: 28, premium: 120 },
  ];

  it('picks one measure per month, labelled by the short month name', () => {
    expect(historyPoints(history, 'lossRatio')).toEqual([
      { label: 'Jan', value: 30 },
      { label: 'Feb', value: 28 },
    ]);
    expect(historyPoints(history, 'premium').map((point) => point.value)).toEqual([100, 120]);
  });

  it('reads the chart out with formatted values', () => {
    expect(historyLabel('Loss ratio', historyPoints(history, 'lossRatio'), (v) => `${v}%`)).toBe(
      'Loss ratio by month: Jan 30%, Feb 28%',
    );
  });

  it('builds both dialog charts, premium read out as compact dollars', () => {
    const charts = historyCharts(history);
    expect(charts.lossRatio.points.map((point) => point.value)).toEqual([30, 28]);
    expect(charts.premium.label).toBe('Premium by month: Jan $100, Feb $120');
  });
});
