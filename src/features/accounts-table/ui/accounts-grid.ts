import { DatePipe } from '@angular/common';
import { Component, type ElementRef, inject, linkedSignal, viewChildren } from '@angular/core';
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
import { Pill } from '@shared/ui';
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

  // Roving focus: only the active row is in the tab order; arrows move it, Enter opens it.
  // New rows (search, sort, page) make the first row active again.
  private readonly rows = viewChildren<ElementRef<HTMLElement>>('row');
  protected readonly activeId = linkedSignal(() => this.store.rowGroups()[0]?.rows[0]?.id ?? null);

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

  protected onRowKeydown(event: KeyboardEvent, account: Account): void {
    // Keys pressed on the row's own buttons (the ⋮ menu) are theirs.
    if (event.target !== event.currentTarget) return;
    // Rows in page order, across the group headings; focusing one makes it the active row.
    const rows = this.rows().map(({ nativeElement }) => nativeElement);
    const index = rows.indexOf(event.currentTarget as HTMLElement);
    const last = rows.length - 1;
    const next = {
      ArrowDown: Math.min(index + 1, last),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: last,
    }[event.key];
    if (event.key === 'Enter') {
      this.open(account);
    } else if (next !== undefined) {
      rows[next]?.focus();
    } else {
      return;
    }
    event.preventDefault();
  }
}
