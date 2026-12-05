import { computed, effect, inject, Injectable, untracked } from '@angular/core';
import { PolicyStatus, PolicyStore } from '@entities/policy';
import {
  type FilterSection,
  type GroupOption,
  groupRows,
  type ListKey,
  matchesText,
  TableState,
} from '@shared/lib';

import { policyTotals } from '../lib/policy-totals';

interface PolicyFilters {
  text: string;
  status: PolicyStatus[];
  lob: string[];
}

/** Values are the policy fields the table can be grouped by. */
enum PolicyGroupField {
  Status = 'status',
  Line = 'lob',
}

/**
 * The policies table: the account's policies searched, filtered and grouped in memory, and the TOTAL of the rows shown.
 */
@Injectable()
export class PoliciesTableStore extends TableState<PolicyFilters, never, PolicyGroupField> {
  private readonly policyStore = inject(PolicyStore);
  readonly policies = this.policyStore.policies;

  /** The policies that match the search (policy number, line) and the filters: the table's rows (and its TOTAL). */
  readonly filteredPolicies = computed(() => {
    const { text, status, lob } = this.state();
    return this.policyStore
      .items()
      .filter(
        (policy) =>
          (status.length === 0 || status.includes(policy.status)) &&
          (lob.length === 0 || lob.includes(policy.lob)) &&
          matchesText(text, policy.policyNo, policy.lob),
      );
  });
  readonly totals = computed(() => policyTotals(this.filteredPolicies()));
  readonly groupMenu: GroupOption<PolicyGroupField>[] = [
    { key: PolicyGroupField.Status, label: 'Status' },
    { key: PolicyGroupField.Line, label: 'Line' },
  ];
  /** The rows shown, in groups when grouped (groups in the order their first rows come). */
  readonly rowGroups = computed(() =>
    groupRows(this.filteredPolicies(), this.state().group, this.groupMenu),
  );

  /** The Filter menu's groups. Statuses are a closed set; lines are the ones this account has. */
  readonly filterMenu = computed((): FilterSection<ListKey<PolicyFilters>>[] => [
    { key: 'status', label: 'Status', options: Object.values(PolicyStatus) },
    {
      key: 'lob',
      label: 'Line',
      options: [...new Set(this.policyStore.items().map((policy) => policy.lob))],
    },
  ]);

  constructor() {
    super({ text: '', status: [], lob: [] }, 'policies');
    // A policy selected on a card must be in the table: drop the filters that hide it.
    effect(() => {
      const id = this.policyStore.selectedId();
      if (id === null) return;
      untracked(() => {
        if (!this.filteredPolicies().some((policy) => policy.id === id)) this.clearFilters();
      });
    });
  }

  protected rowCount(): number {
    return this.filteredPolicies().length;
  }
}
