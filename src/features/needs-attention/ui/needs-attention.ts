import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountStore } from '@entities/account';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert } from '@ng-icons/lucide';
import { PATHS } from '@shared/config';
import { MoreLink } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';

/** What on the account needs the underwriter now. The item links lead to coming-soon. */
@Component({
  selector: 'app-needs-attention',
  imports: [RouterLink, NgIcon, MoreLink, HlmCardImports],
  providers: [provideIcons({ lucideCircleAlert })],
  templateUrl: './needs-attention.html',
})
export class NeedsAttention {
  private readonly store = inject(AccountStore);
  protected readonly items = computed(() => this.store.account().attention);
  protected readonly comingSoon = ['/', PATHS.comingSoon];
}
