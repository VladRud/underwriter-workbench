import { aPolicy } from '@entities/policy/testing';

import { policyTotals } from './policy-totals';

describe('policyTotals', () => {
  it('sums the money, keeps the renewing premium apart and weights the loss ratio by premium', () => {
    const totals = policyTotals([
      aPolicy({ expiringPremium: 100, premium: 110, lossRatio: 20 }),
      aPolicy({ expiringPremium: 100, premium: 130, lossRatio: 60 }),
      // New business: in the sums, not in the renewing premium or the loss ratio.
      aPolicy({ expiringPremium: 0, premium: 60, lossRatio: null }),
    ]);
    expect(totals).toMatchObject({
      count: 3,
      premium: 300,
      expiringPremium: 200,
      renewingPremium: 240,
    });
    expect(totals.lossRatio).toBeCloseTo((20 * 110 + 60 * 130) / 240);
  });

  it('has no loss ratio without policies', () => {
    expect(policyTotals([])).toMatchObject({ count: 0, premium: 0, lossRatio: null });
  });
});
