import type { Policy } from '../model/policy.model';

/** Renewal premium against expiring premium, in percent; `null` for a policy with nothing expiring. */
export function rateChange(premium: number, expiringPremium: number): number | null {
  return expiringPremium > 0 ? ((premium - expiringPremium) / expiringPremium) * 100 : null;
}

/** A rate change above 5% is a steep increase, flagged on screen (as on the mockup: 3.3% plain, 6.1% red). */
export function isSteepRateChange(change: number | null): boolean {
  return change !== null && change > 5;
}

export interface PolicyTotals {
  count: number;
  expiringTech: number;
  expiringPremium: number;
  renewalToTech: number;
  renewalTech: number;
  premium: number;
  /** Over the policies that renew (have an expiring premium). */
  rateChange: number | null;
  /** Premium-weighted, over the policies that have a loss ratio. */
  lossRatio: number | null;
}

const sum = (policies: readonly Policy[], pick: (policy: Policy) => number) =>
  policies.reduce((total, policy) => total + pick(policy), 0);

/** Sums and averages over a set of policies (a table's TOTAL row). */
export function policyTotals(policies: readonly Policy[]): PolicyTotals {
  const renewing = policies.filter((policy) => policy.expiringPremium > 0);
  const rated = policies.filter((policy) => policy.lossRatio !== null);
  const ratedPremium = sum(rated, (policy) => policy.premium);
  return {
    count: policies.length,
    expiringTech: sum(policies, (policy) => policy.expiringTech),
    expiringPremium: sum(policies, (policy) => policy.expiringPremium),
    renewalToTech: sum(policies, (policy) => policy.renewalToTech),
    renewalTech: sum(policies, (policy) => policy.renewalTech),
    premium: sum(policies, (policy) => policy.premium),
    rateChange: rateChange(
      sum(renewing, (policy) => policy.premium),
      sum(renewing, (policy) => policy.expiringPremium),
    ),
    lossRatio:
      ratedPremium > 0
        ? sum(rated, (policy) => (policy.lossRatio ?? 0) * policy.premium) / ratedPremium
        : null,
  };
}

/** Each line's share of the premium, in percent, biggest first. */
export function exposureByLine(policies: readonly Policy[]): { lob: string; share: number }[] {
  const total = sum(policies, (policy) => policy.premium);
  if (total === 0) return [];
  const byLine = new Map<string, number>();
  for (const { lob, premium } of policies) byLine.set(lob, (byLine.get(lob) ?? 0) + premium);
  return [...byLine]
    .map(([lob, premium]) => ({ lob, share: (premium / total) * 100 }))
    .sort((a, b) => b.share - a.share);
}
