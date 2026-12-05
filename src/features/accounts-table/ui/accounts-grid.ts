import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  type Account,
  AccountSortField,
  AccountStatusDot,
  LossRatioBadge,
  WinnabilityBadge,
} from '@entities/account';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucideChevronUp, lucideEllipsisVertical } from '@ng-icons/lucide';
import { SortOrder } from '@shared/api';
import { PATHS } from '@shared/config';
import { CompactCurrencyPipe } from '@shared/lib';
import { Pill, RovingRow, RovingRows } from '@shared/ui';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { AccountsTableStore } from '../model/accounts-table.store';
import { COLUMNS } from './columns';

/** The accounts table: sortable headers, one row per account (under group headings when grouped), arrow keys between rows. */
@Component({
  selector: 'app-accounts-grid',
  imports: [
    Pill,
    RovingRows,
    RovingRow,
    DatePipe,
    RouterLink,
    NgIcon,
    CompactCurrencyPipe,
    AccountStatusDot,
    LossRatioBadge,
    WinnabilityBadge,
    HlmBadgeImports,
    HlmDropdownMenuImports,
    HlmTableImports,
  ],
  providers: [provideIcons({ lucideChevronDown, lucideChevronUp, lucideEllipsisVertical })],
  templateUrl: './accounts-grid.html',
})
export class AccountsGrid {
  private readonly router = inject(Router);
  protected readonly store = inject(AccountsTableStore);
  protected readonly columns = COLUMNS;
  protected readonly accountsPath = PATHS.accounts;

  protected ariaSort(field: AccountSortField): 'ascending' | 'descending' | 'none' {
    const { sort, order } = this.store.state();
    if (sort !== field) return 'none';
    return order === SortOrder.Asc ? 'ascending' : 'descending';
  }

  /** A header click: a new column sorts ascending, the same column flips the order. */
  protected sortBy(field: AccountSortField): void {
    const { sort, order } = this.store.state();
    const flip = sort === field && order === SortOrder.Asc;
    this.store.patch({ sort: field, order: flip ? SortOrder.Desc : SortOrder.Asc });
  }

  protected open(account: Account): void {
    void this.router.navigate(['/', PATHS.accounts, account.id]);
  }
}
