import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { LookupsStore } from '@entities/lookups';
import { PolicyApi, PolicyStatus, PolicyStore } from '@entities/policy';
import { routeDialogCloser } from '@shared/lib';
import { BlockState, Pill } from '@shared/ui';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';

import { policyFormValue, policySchema, toPolicyDraft } from '../model/policy.schema';

/** The money fields after the first row, in the order of the policies table. */
const MONEY_FIELDS = [
  { key: 'expiringTech', label: 'Expiring tech' },
  { key: 'expiringPremium', label: 'Expiring premium' },
  { key: 'renewalToTech', label: 'Renewal to tech' },
  { key: 'renewalTech', label: 'Renewal tech' },
  { key: 'premium', label: 'Renewal premium' },
] as const;

/**
 * Add or edit a policy: the dialog of the child routes `policies/new` and `policies/:policyId/edit`.
 * Save closes it at once; the row shows as pending and rolls back if the server refuses (`PolicyStore`).
 * Save stays enabled on an invalid form (a click touches every field, so every error shows) and is off while
 * the number is checked. The loader of the save is on the row, not here: the dialog closes at once.
 */
@Component({
  selector: 'app-policy-form-dialog',
  imports: [
    FormField,
    FormRoot,
    BlockState,
    Pill,
    HlmDialogImports,
    HlmInputImports,
    HlmFieldImports,
  ],
  templateUrl: './policy-form-dialog.html',
})
export class PolicyFormDialog {
  /** From the edit route; none for a new policy. */
  readonly policyId = input<number | undefined, string | undefined>(undefined, {
    transform: (id) => (id === undefined ? undefined : Number(id)),
  });

  private readonly store = inject(PolicyStore);
  protected readonly policies = this.store.policies;
  private readonly api = inject(PolicyApi);
  protected readonly lobs = inject(LookupsStore).lobs;
  protected readonly statuses = Object.values(PolicyStatus);
  protected readonly moneyFields = MONEY_FIELDS;
  protected readonly close = routeDialogCloser();

  protected readonly editing = computed(() => this.policyId() !== undefined);
  /** The policy to edit, once the policies are loaded. */
  private readonly policy = computed(() =>
    this.store.items().find((policy) => policy.id === this.policyId()),
  );
  /** An edit link to a policy this account doesn't have. */
  protected readonly missing = computed(() => this.editing() && !this.policy());

  // Starts over when the policy to edit arrives (a deep link opens before the policies load).
  private readonly value = linkedSignal(() => policyFormValue(this.policy()));
  protected readonly form = form(
    this.value,
    policySchema((policyNo) => this.api.checkUniqueRequest(policyNo, this.policyId())),
    {
      submission: {
        // A number whose check is still running counts as invalid; Save is disabled meanwhile anyway.
        ignoreValidators: 'none',
        action: async () => {
          const draft = toPolicyDraft(this.value());
          const id = this.policyId();
          void (id === undefined ? this.store.add(draft) : this.store.update(id, draft));
          this.close();
          return undefined;
        },
      },
    },
  );
}
