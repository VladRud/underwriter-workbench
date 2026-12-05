import { DatePipe } from '@angular/common';
import {
  afterRenderEffect,
  Component,
  type ElementRef,
  inject,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountStore, LossRatioBadge } from '@entities/account';
import { LobIcon, type Policy, PolicyStatusDot, PolicyStore, RateChange } from '@entities/policy';
import { AuthStore } from '@entities/session';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsisVertical } from '@ng-icons/lucide';
import { UsdPipe } from '@shared/lib';
import { BlockState, Pill, Section } from '@shared/ui';
import { FilterMenu } from '@shared/ui/filter-menu';
import { GroupMenu } from '@shared/ui/group-menu';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { PoliciesTableStore } from '../model/policies-table.store';

/**
 * The account's policies with search, filters and groups, the computed rate change and a TOTAL of the rows shown.
 * A policy selected on a card is scrolled to and highlighted. Add and Edit open the policy form route;
 * Delete asks first, then removes the row at once (rolled back if the server refuses).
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
    HlmButtonImports,
    HlmCardImports,
    HlmDialogImports,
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
  protected readonly canEdit = inject(AuthStore).canEdit;
  /** The header's columns, actions included: a group heading spans them all. */
  protected readonly columnCount = 12;
  /** The policy the confirmation asks about; kept while the dialog closes, so its title doesn't go blank. */
  protected readonly toDelete = signal<Policy | null>(null);
  protected readonly deleteOpen = signal(false);
  /** Set when Delete was confirmed: its ⋮ is gone, so focus goes to the search box instead. */
  private deleted = false;
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');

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

  protected askToDelete(policy: Policy): void {
    this.toDelete.set(policy);
    this.deleteOpen.set(true);
  }

  protected confirmDelete(): void {
    const policy = this.toDelete();
    this.deleted = true;
    this.deleteOpen.set(false);
    if (policy) void this.policyStore.remove(policy.id);
  }

  protected onDeleteClosed(): void {
    this.deleteOpen.set(false);
    if (this.deleted) this.search().nativeElement.focus();
    this.deleted = false;
  }
}
