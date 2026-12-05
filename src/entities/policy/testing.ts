// Test builders, for specs only (lint lets specs import a slice's testing.ts as well as its index.ts).
import { type Policy, PolicyStatus } from './model/policy.model';

/** A policy with neutral defaults; pass only what the test is about. */
export function aPolicy(changes: Partial<Policy> = {}): Policy {
  return {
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
  };
}
