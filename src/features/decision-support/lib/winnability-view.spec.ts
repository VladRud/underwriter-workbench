import { factorBars, positionBars, trendLabel, trendPoints } from './winnability-view';

describe('winnability view', () => {
  it('labels the trend by month and reads it out', () => {
    const points = trendPoints([
      { month: '2025-01', score: 71 },
      { month: '2025-02', score: 74 },
    ]);
    expect(points).toEqual([
      { label: 'Jan', value: 71 },
      { label: 'Feb', value: 74 },
    ]);
    expect(trendLabel(points)).toBe('Winnability trend: Jan 71%, Feb 74%');
  });

  it('puts the score next to the market and the top competitor', () => {
    const bars = positionBars(82, { trend: [], factors: [], market: 68, topCompetitor: 88 });
    expect(bars.map((bar) => bar.valueLabel)).toEqual(['82%', '68%', '88%']);
  });

  it('splits the factors, strongest first, scaled to the strongest of either kind', () => {
    const { raising, lowering } = factorBars([
      { label: 'Loss history', impact: 10 },
      { label: 'Premium pricing', impact: -40 },
      { label: 'Broker', impact: 20 },
      { label: 'Neutral', impact: 0 },
    ]);
    expect(raising.map((bar) => [bar.label, bar.value])).toEqual([
      ['Broker', 50],
      ['Loss history', 25],
    ]);
    expect(lowering.map((bar) => [bar.label, bar.value])).toEqual([['Premium pricing', 100]]);
  });

  it('signs the factor labels', () => {
    const { raising, lowering } = factorBars([
      { label: 'Broker', impact: 20 },
      { label: 'Pricing', impact: -40 },
    ]);
    expect(raising).toEqual([{ label: 'Broker', value: 50, valueLabel: '+20%' }]);
    expect(lowering).toEqual([{ label: 'Pricing', value: 100, valueLabel: '-40%' }]);
  });
});
