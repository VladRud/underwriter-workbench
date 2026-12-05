import type { Policy } from '@entities/policy';

export interface PolicyTotals {
  count: number;
  expiringTech: number;
  /** Only renewing policies have an expiring premium, so this is also the renewing ones' expiring premium. */
  expiringPremium: number;
  renewalToTech: number;
  renewalTech: number;
  premium: number;
  /** The premium of the renewing policies (those with an expiring premium): the base of the TOTAL rate change. */
  renewingPremium: number;
  /** Premium-weighted, over the policies that have a loss ratio. */
  lossRatio: number | null;
}

const sum = (policies: readonly Policy[], pick: (policy: Policy) => number) =>
  policies.reduce((total, policy) => total + pick(policy), 0);

/** The TOTAL row: sums, the renewing premium and the premium-weighted loss ratio of the rows shown. */
export function policyTotals(policies: readonly Policy[]): PolicyTotals {
  const rated = policies.filter((policy) => policy.lossRatio !== null);
  const ratedPremium = sum(rated, (policy) => policy.premium);
  return {
    count: policies.length,
    expiringTech: sum(policies, (policy) => policy.expiringTech),
    expiringPremium: sum(policies, (policy) => policy.expiringPremium),
    renewalToTech: sum(policies, (policy) => policy.renewalToTech),
    renewalTech: sum(policies, (policy) => policy.renewalTech),
    premium: sum(policies, (policy) => policy.premium),
    renewingPremium: sum(
      policies.filter((policy) => policy.expiringPremium > 0),
      (policy) => policy.premium,
    ),
    lossRatio:
      ratedPremium > 0
        ? sum(rated, (policy) => (policy.lossRatio ?? 0) * policy.premium) / ratedPremium
        : null,
  };
}
