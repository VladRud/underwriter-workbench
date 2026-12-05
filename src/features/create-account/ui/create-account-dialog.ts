import { Component, DestroyRef, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { NewAccountStore } from '@entities/account';
import { LookupsStore } from '@entities/lookups';
import { PATHS } from '@shared/config';
import { routeDialogCloser, ToastService } from '@shared/lib';
import { Pill } from '@shared/ui';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

import { accountSchema, EMPTY_ACCOUNT, toNewAccount } from '../model/account.schema';

/**
 * New account: the dialog of the child route `/dashboard/new-account`. Not optimistic: Save waits for the server,
 * then a toast links to the account and the page's account list reloads (`NewAccountStore`).
 * A failed request keeps the dialog open; the error toast comes from the interceptor.
 */
@Component({
  selector: 'app-create-account-dialog',
  imports: [
    FormField,
    FormRoot,
    Pill,
    HlmButtonImports,
    HlmDialogImports,
    HlmInputImports,
    HlmFieldImports,
    HlmSpinnerImports,
  ],
  templateUrl: './create-account-dialog.html',
})
export class CreateAccountDialog {
  private readonly store = inject(NewAccountStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly lookups = inject(LookupsStore);
  protected readonly close = routeDialogCloser();

  /** Closed while the request was out (Esc, another page): the answer must not navigate anywhere then. */
  private destroyed = false;

  private readonly value = signal(EMPTY_ACCOUNT);
  protected readonly form = form(this.value, accountSchema, {
    submission: {
      action: async () => {
        try {
          const account = await this.store.create(toNewAccount(this.value()));
          this.toast.success(`${account.name} created.`, {
            label: 'Open',
            onClick: () => void this.router.navigate(['/', PATHS.accounts, account.id]),
          });
          if (!this.destroyed) this.close();
        } catch {
          // The interceptor has shown the error; the form stays as it was, ready for another try.
        }
        return undefined;
      },
    },
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }
}
