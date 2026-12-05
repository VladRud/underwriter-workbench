import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  afterRenderEffect,
  Component,
  type ElementRef,
  inject,
  untracked,
  viewChildren,
} from '@angular/core';
import { AccountStore, LossRatioBadge } from '@entities/account';
import { LobIcon, PolicyStatusDot, PolicyStore, RateChange, rateChange } from '@entities/policy';
import { BlockState, Section } from '@shared/ui';
import { FilterMenu } from '@shared/ui/filter-menu';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { PoliciesTableStore } from '../model/policies-table.store';

/**
 * The account's policies with search and filters, the computed rate change and a TOTAL of the rows shown.
 * A policy selected on a card is scrolled to and highlighted.
 */
@Component({
  selector: 'app-policies-table',
  imports: [
    CurrencyPipe,
    DatePipe,
    LobIcon,
    PolicyStatusDot,
    RateChange,
    LossRatioBadge,
    BlockState,
    FilterMenu,
    Section,
    HlmInputImports,
    HlmCardImports,
    HlmTableImports,
  ],
  providers: [PoliciesTableStore],
  templateUrl: './policies-table.html',
})
export class PoliciesTable {
  protected readonly table = inject(PoliciesTableStore);
  protected readonly selection = inject(PolicyStore);
  protected readonly account = inject(AccountStore).account;
  protected readonly rateChange = rateChange;

  private readonly rows = viewChildren<ElementRef<HTMLElement>>('row');

  constructor() {
    // A card click: bring the row into view and move focus to it, so keyboard users land there too.
    afterRenderEffect(() => {
      const id = String(this.selection.selectedId());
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
