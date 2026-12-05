import { computed, inject, linkedSignal, type Signal } from '@angular/core';

import { PolicyApi } from '../api/policy.api';

/**
 * The policies of one account and the one selected among them, shared by the account page's blocks.
 * The account page creates it with its account id (an entity can't reach `AccountStore` itself).
 */
export class PolicyStore {
  /** The request, for a block's loading and error states. */
  readonly policies;
  /** The loaded policies; empty while loading or after an error. */
  readonly items = computed(() => (this.policies.hasValue() ? this.policies.value() : []));

  private readonly selected;
  /** The selected policy (picked on a card); `null` for none, and again for each account. */
  readonly selectedId;

  // The fields that need the id are set here: field initializers can't see a constructor parameter.
  constructor(accountId: Signal<number>) {
    this.policies = inject(PolicyApi).list(accountId);
    this.selected = linkedSignal<number, number | null>({
      source: accountId,
      computation: () => null,
      // A selection is a request to show the policy: selecting the same one again must reach the table again
      // (to scroll back to it, or to clear filters that now hide it).
      equal: () => false,
    });
    this.selectedId = this.selected.asReadonly();
  }

  select(id: number): void {
    this.selected.set(id);
  }
}
