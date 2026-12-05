import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountStore, LIFECYCLE_STAGE_LABELS, LifecycleStage } from '@entities/account';
import { PATHS } from '@shared/config';
import { CheckMark, MoreLink, Section, Stepper } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';

const STAGES = Object.values(LifecycleStage);

/** Where the account is in its lifecycle, and its compliance checklist. */
@Component({
  selector: 'app-account-status-section',
  imports: [RouterLink, CheckMark, MoreLink, Section, Stepper, HlmCardImports],
  templateUrl: './account-status-section.html',
  host: { class: 'grid gap-4 lg:grid-cols-[3fr_2fr]' },
})
export class AccountStatusSection {
  private readonly account = inject(AccountStore).account;
  protected readonly steps = STAGES.map((stage) => LIFECYCLE_STAGE_LABELS[stage]);
  protected readonly current = computed(() => STAGES.indexOf(this.account().lifecycleStage));
  protected readonly compliance = computed(() => this.account().compliance);
  protected readonly comingSoon = ['/', PATHS.comingSoon];
}
