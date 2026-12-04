import { computed, debounced, inject, Injectable } from '@angular/core';
import { AccountApi, AccountSortField } from '@entities/account';
import { SortOrder } from '@shared/api';
import { oneOf, pageNumber, syncWithUrl, TableState, text } from '@shared/lib';

/** My accounts: the table state, mirrored in the URL, and the page of accounts it loads from the server. */
@Injectable()
export class AccountsTableStore extends TableState<{ name_like: string }, AccountSortField> {
  // Read one by one, so a keystroke in the search box doesn't rebuild the request before the search catches up.
  private readonly nameLike = debounced(
    computed(() => this.state().name_like),
    300,
  );
  private readonly sort = computed(() => this.state().sort);
  private readonly order = computed(() => this.state().order);
  private readonly page = computed(() => this.state().page);

  readonly accounts = inject(AccountApi).list(() => ({
    name_like: this.nameLike.value(),
    sort: this.sort(),
    order: this.order(),
    page: this.page(),
    pageSize: this.pageSize,
  }));

  constructor() {
    super({ name_like: '' });
    // acc-name_like, acc-sort, acc-order, acc-page
    syncWithUrl(this.state, (value) => this.patch(value), 'acc', {
      name_like: text(),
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
