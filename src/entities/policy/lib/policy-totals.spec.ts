import { type Policy, PolicyStatus } from '../model/policy.model';
import { exposureByLine, isSteepRateChange, policyTotals, rateChange } from './policy-totals';

const policy = (changes: Partial<Policy>): Policy => ({
  id: 1,
  accountId: 101,
  policyNo: 'PL-2026-0001',
  lob: 'Marine Cargo',
  status: PolicyStatus.Active,
  effective: null,
  expiration: null,
  expiringTech: 0,
  expiringPremium: 0,
  renewalToTech: 0,
  renewalTech: 0,
  premium: 0,
  lossRatio: null,
  ...changes,
});

describe('policy totals', () => {
  it('gives no rate change for a policy with nothing expiring', () => {
    expect(rateChange(110, 100)).toBeCloseTo(10);
    expect(rateChange(75_000, 0)).toBeNull();
  });

  it('flags a rate change above 5% as steep', () => {
    expect(isSteepRateChange(5)).toBe(false);
    expect(isSteepRateChange(6.1)).toBe(true);
    expect(isSteepRateChange(null)).toBe(false);
  });

  it('counts the rate change over renewing policies and weights the loss ratio by premium', () => {
    const totals = policyTotals([
      policy({ expiringPremium: 100, premium: 110, lossRatio: 20 }),
      policy({ expiringPremium: 100, premium: 130, lossRatio: 60 }),
      // New business: in the sums, but not in the rate change or the loss ratio.
      policy({ expiringPremium: 0, premium: 60, lossRatio: null }),
    ]);
    expect(totals.count).toBe(3);
    expect(totals.premium).toBe(300);
    expect(totals.expiringPremium).toBe(200);
    expect(totals.rateChange).toBeCloseTo(20);
    expect(totals.lossRatio).toBeCloseTo((20 * 110 + 60 * 130) / 240);
  });

  it('has no rate change or loss ratio without policies', () => {
    expect(policyTotals([])).toMatchObject({
      count: 0,
      premium: 0,
      rateChange: null,
      lossRatio: null,
    });
  });

  it('splits the premium by line, biggest first', () => {
    const exposure = exposureByLine([
      policy({ lob: 'Umbrella', premium: 20 }),
      policy({ lob: 'Marine Cargo', premium: 60 }),
      policy({ lob: 'Umbrella', premium: 20 }),
    ]);
    expect(exposure).toEqual([
      { lob: 'Marine Cargo', share: 60 },
      { lob: 'Umbrella', share: 40 },
    ]);
    expect(exposureByLine([])).toEqual([]);
  });
});
