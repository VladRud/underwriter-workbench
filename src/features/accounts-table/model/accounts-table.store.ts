import {
  computed,
  debounced,
  effect,
  inject,
  Injectable,
  linkedSignal,
  untracked,
} from '@angular/core';
import {
  AccountApi,
  AccountGroupField,
  AccountSortField,
  AccountStatus,
  Appetite,
  NewAccountStore,
} from '@entities/account';
import { LookupsStore } from '@entities/lookups';
import { SortOrder } from '@shared/api';
import {
  type FilterSection,
  type GroupOption,
  groupRows,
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
export class AccountsTableStore extends TableState<
  AccountsFilters,
  AccountSortField,
  AccountGroupField
> {
  private readonly lookups = inject(LookupsStore);

  /** The Filter menu's groups. Status and appetite are closed sets; lines come from the lookups. */
  readonly filterMenu = computed((): FilterSection<ListKey<AccountsFilters>>[] => [
    { key: 'status', label: 'Status', options: Object.values(AccountStatus) },
    { key: 'appetite', label: 'Appetite', options: Object.values(Appetite) },
    { key: 'primaryLob', label: 'Line', options: this.lookups.lobs() },
  ]);

  /** The Group menu's options. */
  readonly groupMenu: GroupOption<AccountGroupField>[] = [
    { key: AccountGroupField.Status, label: 'Status' },
    { key: AccountGroupField.Appetite, label: 'Appetite' },
    { key: AccountGroupField.Line, label: 'Line' },
  ];

  /**
   * The search box's text. It shows every keystroke; the table gets it once typing stops for 300 ms (below).
   * It follows the search back too (a link clears it), but only the search: another filter changing mid-typing
   * must not wipe what is being typed.
   */
  // Through a computed: it only changes when the search does, so another filter changing leaves the text alone.
  readonly searchText = linkedSignal(computed(() => this.state().name_like));
  private readonly typed = debounced(this.searchText, 300);

  // Every state change is a real one (the search box debounces before it patches), so the request is the state.
  readonly accounts = inject(AccountApi).list(() => ({ ...this.state(), pageSize: this.pageSize }));

  /** The page's accounts in their groups (the server sends them sorted by the group first). */
  readonly rowGroups = computed(() =>
    groupRows(
      this.accounts.hasValue() ? this.accounts.value() : [],
      this.state().group,
      this.groupMenu,
    ),
  );

  constructor() {
    super({ name_like: '', status: [], appetite: [], primaryLob: [] }, 'accounts');
    // acc-name_like, acc-status, acc-appetite, acc-primaryLob, acc-sort, acc-order, acc-group, acc-page
    syncWithUrl(this.state, (value) => this.patch(value), 'acc', {
      name_like: text(),
      status: listOf(AccountStatus),
      appetite: listOf(Appetite),
      primaryLob: listOf(),
      sort: oneOf(AccountSortField, null),
      order: oneOf(SortOrder, SortOrder.Asc),
      group: oneOf(AccountGroupField, null),
      page: pageNumber(),
    });

    effect(() => {
      const text = this.typed.value();
      untracked(() => {
        if (text !== this.state().name_like) this.patch({ name_like: text });
      });
    });

    // An account created on the page (the New account dialog) may belong on this page: load it again.
    const newAccounts = inject(NewAccountStore);
    effect(() => {
      if (newAccounts.lastCreated()) untracked(() => this.accounts.reload());
    });
  }

  /** json-server sends the total in a header; none while the next page loads, and no pages after an error. */
  protected rowCount(): number | undefined {
    if (this.accounts.error()) return 0;
    const total = this.accounts.headers()?.get('X-Total-Count');
    return total == null ? undefined : Number(total);
  }
}
