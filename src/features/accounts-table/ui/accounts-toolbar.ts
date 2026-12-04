import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SortOrder } from '@shared/api';
import { PATHS } from '@shared/config';
import { SORT_ORDERS } from '@shared/lib';
import { Pill } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputImports } from '@spartan-ng/helm/input';

import { AccountsTableStore } from '../model/accounts-table.store';
import { SORT_OPTIONS } from './columns';

/** The title row of My accounts: search, the Sort menu and "+ New". */
@Component({
  selector: 'app-accounts-toolbar',
  imports: [RouterLink, Pill, HlmCardImports, HlmDropdownMenuImports, HlmInputImports],
  templateUrl: './accounts-toolbar.html',
  host: { class: 'flex flex-wrap items-center gap-3' },
})
export class AccountsToolbar {
  protected readonly store = inject(AccountsTableStore);
  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly SortOrder = SortOrder;
  protected readonly orders = SORT_ORDERS;
  // shortcut: "+ New" leads to coming-soon; phase 5 points it at the create-account dialog.
  protected readonly comingSoon = ['/', PATHS.comingSoon];
}
