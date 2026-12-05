import { monthlyChart } from './monthly-chart';

describe('monthlyChart', () => {
  it('labels the points by month and reads the chart out with formatted values', () => {
    const chart = monthlyChart(
      'Loss ratio by month',
      [
        { month: '2025-01', value: 30 },
        { month: '2025-02', value: 28 },
      ],
      (value) => `${value}%`,
    );
    expect(chart.points).toEqual([
      { label: 'Jan', value: 30 },
      { label: 'Feb', value: 28 },
    ]);
    expect(chart.label).toBe('Loss ratio by month: Jan 30%, Feb 28%');
  });
});
