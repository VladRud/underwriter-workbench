import { Component, inject } from '@angular/core';
import { AccountStore } from '@entities/account';
import { RecommendationApi, RecommendationStatus } from '@entities/recommendation';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRocket } from '@ng-icons/lucide';
import { BlockState } from '@shared/ui';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';

/** AI recommendations for the account. Apply comes with the mutations (phase 5). */
@Component({
  selector: 'app-recommendations',
  imports: [NgIcon, BlockState, HlmBadgeImports, HlmCardImports],
  providers: [provideIcons({ lucideRocket })],
  templateUrl: './recommendations.html',
})
export class Recommendations {
  protected readonly recommendations = inject(RecommendationApi).list(inject(AccountStore).id);
  protected readonly Status = RecommendationStatus;
}
