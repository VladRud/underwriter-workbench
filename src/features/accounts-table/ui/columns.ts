import { AccountSortField } from '@entities/account';
import { SortOrder } from '@shared/api';

/** Columns in mockup order; `field` makes a column sortable; `money` aligns it right. Shared by the headers and the Sort menu. */
export const COLUMNS: { label: string; field?: AccountSortField; money?: boolean }[] = [
  { label: 'Account name / type', field: AccountSortField.Name },
  { label: 'Line' },
  { label: 'Broker' },
  { label: 'Renewal date', field: AccountSortField.RenewalDate },
  { label: 'Premium', field: AccountSortField.Premium, money: true },
  { label: 'Rated premium', field: AccountSortField.RatedPremium, money: true },
  { label: 'Loss ratio', field: AccountSortField.LossRatio },
  { label: 'Appetite' },
  { label: 'Status' },
  { label: 'Triage', field: AccountSortField.Triage },
  { label: 'Winnability', field: AccountSortField.Winnability },
];

export const SORT_OPTIONS = COLUMNS.flatMap(({ label, field }) =>
  field ? [{ label, field }] : [],
);

/** The sort orders as the Sort menu shows them. */
export const SORT_ORDERS = [
  { order: SortOrder.Asc, label: 'Ascending' },
  { order: SortOrder.Desc, label: 'Descending' },
] as const;
