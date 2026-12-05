import type { ListQuery } from '@shared/api';

export enum AccountStatus {
  Active = 'Active',
  UnderReview = 'Under review',
  Pending = 'Pending',
}

export enum Appetite {
  High = 'HIGH',
  Medium = 'MEDIUM',
  Cautious = 'CAUTIOUS',
}

export enum LifecycleStage {
  Submitted = 'submitted',
  Review = 'review',
  Quote = 'quote',
  Bind = 'bind',
  Issue = 'issue',
  Renew = 'renew',
}

/** How a lifecycle stage is shown (the status stepper). */
export const LIFECYCLE_STAGE_LABELS: Record<LifecycleStage, string> = {
  [LifecycleStage.Submitted]: 'Submitted',
  [LifecycleStage.Review]: 'Review',
  [LifecycleStage.Quote]: 'Quote',
  [LifecycleStage.Bind]: 'Bind',
  [LifecycleStage.Issue]: 'Issue',
  [LifecycleStage.Renew]: 'Renew',
};

export interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface AccountHistoryPoint {
  month: string;
  lossRatio: number;
  premium: number;
}

/** `impact` > 0 raises winnability, < 0 lowers it. */
export interface WinnabilityFactor {
  label: string;
  impact: number;
}

export interface WinnabilityInsights {
  trend: { month: string; score: number }[];
  market: number;
  topCompetitor: number;
  factors: WinnabilityFactor[];
}

export enum AttentionType {
  Survey = 'survey',
  LossControl = 'loss-control',
  Claims = 'claims',
}

export interface AttentionItem {
  type: AttentionType;
  title: string;
  subtitle: string;
  linkLabel: string;
}

export interface ComplianceItem {
  item: string;
  done: boolean;
}

export interface Account {
  id: number;
  name: string;
  segment: string;
  primaryLob: string;
  broker: string;
  underwriter: string;
  accountNumber: string;
  address: Address;
  logoUrl: string;
  status: AccountStatus;
  renewalDate: string;
  premium: number;
  ratedPremium: number;
  lossRatio: number;
  lossRatioTarget: number;
  appetite: Appetite;
  triage: number;
  winnability: number;
  lifecycleStage: LifecycleStage;
  premiumGrowth: { yoyPct: number; current: number; target: number };
  history: AccountHistoryPoint[];
  winnabilityInsights: WinnabilityInsights;
  attention: AttentionItem[];
  compliance: ComplianceItem[];
}

/** Body of `POST /accounts`; the server fills the rest. */
export type NewAccount = Pick<
  Account,
  'name' | 'segment' | 'primaryLob' | 'broker' | 'renewalDate' | 'premium'
>;

/** Values are the account fields the server sorts by. */
export enum AccountSortField {
  Name = 'name',
  RenewalDate = 'renewalDate',
  Premium = 'premium',
  RatedPremium = 'ratedPremium',
  LossRatio = 'lossRatio',
  Triage = 'triage',
  Winnability = 'winnability',
}

/** Values are the account fields a list can be grouped by. */
export enum AccountGroupField {
  Status = 'status',
  Appetite = 'appetite',
  Line = 'primaryLob',
}

/** A page of accounts; `AccountApi.list` turns it into the json-server query. */
export interface AccountListQuery extends ListQuery<AccountSortField, AccountGroupField> {
  /** The account name contains this text. */
  name_like?: string;
  /** Any of these; the server takes a repeated param as "or". */
  status?: AccountStatus[];
  appetite?: Appetite[];
  primaryLob?: string[];
}
