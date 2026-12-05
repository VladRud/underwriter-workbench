import { computed, inject, linkedSignal, type Signal } from '@angular/core';
import { OptimisticService } from '@shared/lib';

import { PolicyApi } from '../api/policy.api';
import type { PolicyDraft } from './policy.model';

/**
 * The policies of one account, the one selected among them, and their optimistic writes, shared by the account
 * page's blocks and its policy form. The account page creates it with its account id (an entity can't reach `AccountStore` itself).
 */
export class PolicyStore {
  private readonly api = inject(PolicyApi);
  private readonly optimistic = inject(OptimisticService);
  /** The request, for a block's loading and error states. */
  readonly policies;
  /** The loaded policies; empty while loading or after an error. */
  readonly items = computed(() => (this.policies.hasValue() ? this.policies.value() : []));

  private readonly selected;
  /** The selected policy (picked on a card); `null` for none, and again for each account. */
  readonly selectedId;

  // The fields that need the id are set here: field initializers can't see a constructor parameter.
  constructor(private readonly accountId: Signal<number>) {
    this.policies = this.api.list(accountId);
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

  /** Whether the policy is being saved (added, edited or deleted): its row shows a loader, and its actions wait. */
  isPending(id: number): boolean {
    return this.optimistic.isPending(id);
  }

  /** The new row shows at once under a temporary (negative) id and goes away if the server refuses it. */
  add(draft: PolicyDraft): Promise<boolean> {
    const accountId = this.accountId();
    const tempId = -Date.now();
    return this.optimistic.update(
      this.policies,
      tempId,
      (items) => [...items, { ...draft, accountId, id: tempId }],
      this.api.create(accountId, draft),
      (items, saved) => items.map((item) => (item.id === tempId ? saved : item)),
    );
  }

  update(id: number, draft: PolicyDraft): Promise<boolean> {
    return this.optimistic.patch(this.policies, id, draft, this.api.update(id, draft));
  }

  /** The row stays, with its loader, until the server confirms; then it goes. A refusal leaves it as it was. */
  remove(id: number): Promise<boolean> {
    return this.optimistic.update(
      this.policies,
      id,
      (items) => items,
      this.api.remove(id),
      (items) => items.filter((item) => item.id !== id),
    );
  }
}
