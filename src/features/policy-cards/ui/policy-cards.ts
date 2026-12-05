import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { LobIcon, PolicyStore } from '@entities/policy';
import { BlockState, Section } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';

/** One card per policy; a click picks the policy, and the policies table scrolls to its row. */
@Component({
  selector: 'app-policy-cards',
  imports: [CurrencyPipe, DatePipe, LobIcon, BlockState, Section, HlmCardImports],
  templateUrl: './policy-cards.html',
})
export class PolicyCards {
  protected readonly store = inject(PolicyStore);
}
