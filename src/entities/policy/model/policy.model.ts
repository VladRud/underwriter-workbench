export enum PolicyStatus {
  Active = 'Active',
  Pending = 'Pending',
  Expired = 'Expired',
}

export interface Policy {
  id: number;
  accountId: number;
  /** Unique, `PL-YYYY-NNNN`. */
  policyNo: string;
  lob: string;
  status: PolicyStatus;
  effective: string | null;
  expiration: string | null;
  expiringTech: number;
  expiringPremium: number;
  renewalToTech: number;
  renewalTech: number;
  premium: number;
  lossRatio: number | null;
}

/** Form value; `accountId` is passed to `PolicyApi.create` separately. */
export type PolicyDraft = Omit<Policy, 'id' | 'accountId'>;

export interface PolicyNoCheck {
  unique: boolean;
}
