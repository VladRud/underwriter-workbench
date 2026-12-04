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
  protected readonly toName = (account: Account) => account.name;

  // Search: the request goes out 300 ms after the last keystroke.
  protected readonly search = signal('');
  private readonly term = debounced(this.search, 300);
  private readonly results = inject(AccountApi).search(this.term.value);
  // value() throws while the resource is in the error state.
  protected readonly accounts = computed(() =>
    this.results.hasValue() ? this.results.value() : [],
  );
  protected readonly searching = computed(() => this.term.isLoading() || this.results.isLoading());

  // Selection: bound two-way only so that open() can clear the picked account from the input.
  protected readonly selected = signal<Account | null | undefined>(null);

  protected open(account: Account | null | undefined): void {
    if (!account) return;
    void this.router.navigate(['/', PATHS.accounts, account.id]);
    this.selected.set(null);
    this.search.set('');
  }
}
