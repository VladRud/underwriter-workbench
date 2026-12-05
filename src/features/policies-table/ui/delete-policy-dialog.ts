import { Component, computed, inject, input } from '@angular/core';
import { PolicyStore } from '@entities/policy';
import { routeDialogCloser } from '@shared/lib';
import { BlockState, Pill } from '@shared/ui';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';

/**
 * The delete confirmation: the dialog of the child route `policies/:policyId/delete`. Delete closes it and removes
 * the policy through `PolicyStore`: the row waits with its loader and goes once the server confirms.
 */
@Component({
  selector: 'app-delete-policy-dialog',
  imports: [BlockState, Pill, HlmButtonImports, HlmDialogImports],
  templateUrl: './delete-policy-dialog.html',
})
export class DeletePolicyDialog {
  /** From the route. */
  readonly policyId = input.required<number, string>({ transform: Number });

  private readonly store = inject(PolicyStore);
  protected readonly policies = this.store.policies;
  protected readonly close = routeDialogCloser();
  protected readonly policy = computed(() =>
    this.store.items().find((policy) => policy.id === this.policyId()),
  );

  protected delete(): void {
    void this.store.remove(this.policyId());
    this.close();
  }
}
