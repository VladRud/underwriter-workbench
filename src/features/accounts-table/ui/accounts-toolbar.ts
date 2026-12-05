import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SortOrder } from '@shared/api';
import { Pill } from '@shared/ui';
import { FilterMenu } from '@shared/ui/filter-menu';
import { GroupMenu } from '@shared/ui/group-menu';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputImports } from '@spartan-ng/helm/input';

import { AccountsTableStore } from '../model/accounts-table.store';
import { SORT_OPTIONS, SORT_ORDERS } from './columns';

/** The title row of My accounts: search, the Filter, Sort and Group menus and "+ New" (the New account dialog route). */
@Component({
  selector: 'app-accounts-toolbar',
  imports: [
    RouterLink,
    FilterMenu,
    GroupMenu,
    Pill,
    HlmCardImports,
    HlmDropdownMenuImports,
    HlmInputImports,
  ],
  templateUrl: './accounts-toolbar.html',
  host: { class: 'flex flex-wrap items-center gap-2' },
})
export class AccountsToolbar {
  protected readonly store = inject(AccountsTableStore);
  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly SortOrder = SortOrder;
  protected readonly orders = SORT_ORDERS;
}
