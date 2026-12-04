import { Component, computed, debounced, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { type Account, AccountApi } from '@entities/account';
import { PATHS } from '@shared/config';
import { HlmAutocompleteImports } from '@spartan-ng/helm/autocomplete';

/** Server-side search by name; picking a result opens the account. */
@Component({
  selector: 'app-account-search',
  imports: [HlmAutocompleteImports],
  templateUrl: './account-search.html',
})
export class AccountSearch {
  private readonly router = inject(Router);

  protected readonly inputId = 'account-search';
  protected readonly search = signal('');
  protected readonly selected = signal<Account | null | undefined>(null);
  protected readonly toName = (account: Account) => account.name;

  private readonly term = debounced(() => this.search().trim(), 300);
  private readonly results = inject(AccountApi).list(() => {
    const term = this.term.value();
    return term ? { name_like: term, _limit: 5 } : undefined;
  });

  protected readonly accounts = computed(() =>
    this.results.hasValue() ? this.results.value() : [],
  );
  protected readonly searching = computed(
    () => this.results.isLoading() || this.term.value() !== this.search().trim(),
  );

  protected open(account: Account | null | undefined): void {
    if (!account) return;
    void this.router.navigate(['/', PATHS.accounts, account.id]);
    this.selected.set(null);
    this.search.set('');
  }
}
