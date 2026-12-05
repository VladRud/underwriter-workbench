import {
  Component,
  computed,
  debounced,
  effect,
  inject,
  linkedSignal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SortOrder } from '@shared/api';
import { PATHS } from '@shared/config';
import { SORT_ORDERS } from '@shared/lib';
import { Pill } from '@shared/ui';
import { FilterMenu } from '@shared/ui/filter-menu';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputImports } from '@spartan-ng/helm/input';

import { AccountsTableStore } from '../model/accounts-table.store';
import { SORT_OPTIONS } from './columns';

/** The title row of My accounts: search, the Filter and Sort menus and "+ New". */
@Component({
  selector: 'app-accounts-toolbar',
  imports: [RouterLink, FilterMenu, Pill, HlmCardImports, HlmDropdownMenuImports, HlmInputImports],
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

  // The box shows every keystroke; the table gets the text once typing stops for 300 ms.
  // It follows the search back too (e.g. a link clears it), but only the search: another filter
  // changing mid-typing must not wipe what is being typed.
  private readonly search = computed(() => this.store.state().name_like);
  protected readonly searchText = linkedSignal(this.search);
  private readonly typed = debounced(this.searchText, 300);

  constructor() {
    effect(() => {
      const text = this.typed.value();
      untracked(() => {
        if (text !== this.store.state().name_like) this.store.patch({ name_like: text });
      });
    });
  }
}
