import { DatePipe } from '@angular/common';
import {
  afterRenderEffect,
  Component,
  type ElementRef,
  inject,
  untracked,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountStore, LossRatioBadge } from '@entities/account';
import { LobIcon, PolicyStatusDot, PolicyStore, RateChange } from '@entities/policy';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsisVertical } from '@ng-icons/lucide';
import { UsdPipe } from '@shared/lib';
import { BlockState, Pill, Section } from '@shared/ui';
import { FilterMenu } from '@shared/ui/filter-menu';
import { GroupMenu } from '@shared/ui/group-menu';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { PoliciesTableStore } from '../model/policies-table.store';

/** The search box's id: the delete dialog moves focus there once the deleted row is gone. */
export const POLICIES_SEARCH_ID = 'policies-search';

const COLUMNS = [
  'Line',
  'Eff. date',
  'Exp. date',
  'Status',
  'Expiring tech',
  'Expiring premium',
  'Renewal to tech',
  'Renewal tech',
  'Renewal premium',
  'Rate change',
  'Loss ratio',
];

/**
 * The account's policies with search, filters and groups, the computed rate change and a TOTAL of the rows shown.
 * A policy selected on a card is scrolled to and highlighted. Add, Edit and Delete link to their dialog routes;
 * the table only shows `PolicyStore`, so a change shows here by itself.
 */
@Component({
  selector: 'app-policies-table',
  imports: [
    UsdPipe,
    DatePipe,
    LobIcon,
    PolicyStatusDot,
    RateChange,
    LossRatioBadge,
    RouterLink,
    NgIcon,
    BlockState,
    FilterMenu,
    GroupMenu,
    Pill,
    Section,
    HlmCardImports,
    HlmDropdownMenuImports,
    HlmInputImports,
    HlmSpinnerImports,
    HlmTableImports,
  ],
  providers: [PoliciesTableStore, provideIcons({ lucideEllipsisVertical })],
  templateUrl: './policies-table.html',
})
export class PoliciesTable {
  protected readonly table = inject(PoliciesTableStore);
  protected readonly policyStore = inject(PolicyStore);
  protected readonly account = inject(AccountStore).account;
  /** The columns, as on the mockup; the actions column comes after them. */
  protected readonly columns = COLUMNS;
  protected readonly searchId = POLICIES_SEARCH_ID;

  private readonly rows = viewChildren<ElementRef<HTMLElement>>('row');

  constructor() {
    // A card click: bring the row into view and move focus to it, so keyboard users land there too.
    afterRenderEffect(() => {
      const id = String(this.policyStore.selectedId());
      const row = untracked(this.rows).find((r) => r.nativeElement.dataset['policyId'] === id);
      const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      row?.nativeElement.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'center',
      });
      row?.nativeElement.focus({ preventScroll: true });
    });
  }
}
