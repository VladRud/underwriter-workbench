import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  type ElementRef,
  inject,
  linkedSignal,
  viewChildren,
} from '@angular/core';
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

  /** Each account's place among all the rows, across the groups: the roving focus counts rows, not groups. */
  protected readonly rowIndex = computed(
    () =>
      new Map(
        this.store
          .rowGroups()
          .flatMap(({ rows }) => rows)
          .map((account, i) => [account.id, i]),
      ),
  );

  // Roving focus: only the active row is in the tab order; arrows move it, Enter opens it.
  // New rows (search, sort, page) make the first row active again.
  private readonly rows = viewChildren<ElementRef<HTMLElement>>('row');
  protected readonly activeRow = linkedSignal({ source: this.rows, computation: () => 0 });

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

  protected onRowKeydown(event: KeyboardEvent, index: number, account: Account): void {
    // Keys pressed on the row's own buttons (the ⋮ menu) are theirs.
    if (event.target !== event.currentTarget) return;
    const last = this.rows().length - 1;
    const next = {
      ArrowDown: Math.min(index + 1, last),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: last,
    }[event.key];
    if (event.key === 'Enter') {
      this.open(account);
    } else if (next !== undefined) {
      this.activeRow.set(next);
      this.rows()[next]?.nativeElement.focus();
    } else {
      return;
    }
    event.preventDefault();
  }
}
