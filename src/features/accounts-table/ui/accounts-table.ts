import { Component, computed, inject } from '@angular/core';
import { BlockState, Pager } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';

import { AccountsTableStore } from '../model/accounts-table.store';
import { AccountsGrid } from './accounts-grid';
import { AccountsToolbar } from './accounts-toolbar';

/**
 * The My accounts block: provides the store and lays out the toolbar, the table and the pager.
 * The store owns the state and its rules; the parts only show it and call its actions.
 */
@Component({
  selector: 'app-accounts-table',
  imports: [BlockState, Pager, AccountsToolbar, AccountsGrid, HlmCardImports],
  providers: [AccountsTableStore],
  templateUrl: './accounts-table.html',
})
export class AccountsTable {
  protected readonly store = inject(AccountsTableStore);
  protected readonly emptyText = computed(() =>
    this.store.filtersOn() ? 'No accounts match the search or filters.' : 'No accounts yet.',
  );
}
