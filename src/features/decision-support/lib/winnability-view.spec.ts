import { factorBars } from './winnability-view';

describe('factorBars', () => {
  it('splits the factors, strongest first, scaled to the strongest of either kind, labels signed', () => {
    const { raising, lowering } = factorBars([
      { label: 'Loss history', impact: 10 },
      { label: 'Premium pricing', impact: -40 },
      { label: 'Broker', impact: 20 },
      { label: 'Neutral', impact: 0 },
    ]);
    expect(raising).toEqual([
      { label: 'Broker', value: 50, valueLabel: '+20%' },
      { label: 'Loss history', value: 25, valueLabel: '+10%' },
    ]);
    expect(lowering).toEqual([{ label: 'Premium pricing', value: 100, valueLabel: '-40%' }]);
  });
});
