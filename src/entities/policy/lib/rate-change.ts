/** Renewal premium against expiring premium, in percent; `null` with nothing expiring. */
export function rateChange(premium: number, expiringPremium: number): number | null {
  return expiringPremium > 0 ? ((premium - expiringPremium) / expiringPremium) * 100 : null;
}

/** A rate change above 5% is a steep increase, flagged on screen (as on the mockup: 3.3% plain, 6.1% red). */
export function isSteepRateChange(change: number | null): boolean {
  return change !== null && change > 5;
}
