import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { LobIcon, PolicyStore } from '@entities/policy';
import { UsdPipe } from '@shared/lib';
import { BlockState, Section } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';

/** One card per policy; a click picks the policy, and the policies table scrolls to its row. */
@Component({
  selector: 'app-policy-cards',
  imports: [UsdPipe, DatePipe, LobIcon, BlockState, Section, HlmCardImports],
  templateUrl: './policy-cards.html',
})
export class PolicyCards {
  protected readonly policyStore = inject(PolicyStore);
}
