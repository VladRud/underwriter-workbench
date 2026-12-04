import { AccountSortField } from '@entities/account';

/** Columns in mockup order; `field` makes a column sortable. Shared by the table headers and the Sort menu. */
export const COLUMNS: { label: string; field?: AccountSortField }[] = [
  { label: 'Account name / type', field: AccountSortField.Name },
  { label: 'Line' },
  { label: 'Broker' },
  { label: 'Renewal date', field: AccountSortField.RenewalDate },
  { label: 'Premium', field: AccountSortField.Premium },
  { label: 'Rated premium', field: AccountSortField.RatedPremium },
  { label: 'Loss ratio', field: AccountSortField.LossRatio },
  { label: 'Appetite' },
  { label: 'Status' },
  { label: 'Triage', field: AccountSortField.Triage },
  { label: 'Winnability', field: AccountSortField.Winnability },
];

export const SORT_OPTIONS = COLUMNS.flatMap(({ label, field }) =>
  field ? [{ label, field }] : [],
);
