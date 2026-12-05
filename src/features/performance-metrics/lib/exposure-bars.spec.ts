import { type Policy, PolicyStatus } from '@entities/policy';

import { exposureBars } from './exposure-bars';

const policy = (lob: string, premium: number): Policy => ({
  id: 1,
  accountId: 101,
  policyNo: 'PL-2026-0001',
  lob,
  status: PolicyStatus.Active,
  effective: null,
  expiration: null,
  expiringTech: 0,
  expiringPremium: 0,
  renewalToTech: 0,
  renewalTech: 0,
  premium,
  lossRatio: null,
});

describe('exposureBars', () => {
  it('labels each line with its share of the premium, biggest first', () => {
    expect(
      exposureBars([policy('Umbrella', 20), policy('Marine Cargo', 70), policy('Umbrella', 10)]),
    ).toEqual([
      { label: 'Marine Cargo', value: 70, valueLabel: '70%' },
      { label: 'Umbrella', value: 30, valueLabel: '30%' },
    ]);
  });
});
