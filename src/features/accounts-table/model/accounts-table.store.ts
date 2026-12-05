import { computed, inject, Injectable } from '@angular/core';
import { AccountApi, AccountSortField, AccountStatus, Appetite } from '@entities/account';
import { LookupsStore } from '@entities/lookups';
import { SortOrder } from '@shared/api';
import {
  type FilterGroup,
  type ListKey,
  listOf,
  oneOf,
  pageNumber,
  syncWithUrl,
  TableState,
  text,
} from '@shared/lib';

/** The table's filters, named as the server names them. */
interface AccountsFilters {
  name_like: string;
  status: AccountStatus[];
  appetite: Appetite[];
  primaryLob: string[];
}

/** My accounts: the table state, mirrored in the URL, and the page of accounts it loads from the server. */
@Injectable()
export class AccountsTableStore extends TableState<AccountsFilters, AccountSortField> {
  private readonly lookups = inject(LookupsStore);

  /** The Filter menu's groups. Status and appetite are closed sets; lines come from the lookups. */
  readonly filterMenu = computed((): FilterGroup<ListKey<AccountsFilters>>[] => [
    { key: 'status', label: 'Status', options: Object.values(AccountStatus) },
    { key: 'appetite', label: 'Appetite', options: Object.values(Appetite) },
    { key: 'primaryLob', label: 'Line', options: this.lookups.lobs() },
  ]);

  // Every state change is a real one (the search box debounces before it patches), so the request is the state.
  readonly accounts = inject(AccountApi).list(() => ({ ...this.state(), pageSize: this.pageSize }));

  constructor() {
    super({ name_like: '', status: [], appetite: [], primaryLob: [] }, 'accounts');
    // acc-name_like, acc-status, acc-appetite, acc-primaryLob, acc-sort, acc-order, acc-page
    syncWithUrl(this.state, (value) => this.patch(value), 'acc', {
      name_like: text(),
      status: listOf(AccountStatus),
      appetite: listOf(Appetite),
      primaryLob: listOf(),
      sort: oneOf(AccountSortField, null),
      order: oneOf(SortOrder, SortOrder.Asc),
      page: pageNumber(),
    });
  }

  /** json-server sends the total in a header; none while the next page loads, and no pages after an error. */
  protected rowCount(): number | undefined {
    if (this.accounts.error()) return 0;
    const total = this.accounts.headers()?.get('X-Total-Count');
    return total == null ? undefined : Number(total);
  }
}
