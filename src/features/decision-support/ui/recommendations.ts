import { Component, inject } from '@angular/core';
import { RecommendationStatus } from '@entities/recommendation';
import { AuthStore, ViewerLock } from '@entities/session';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRocket } from '@ng-icons/lucide';
import { OptimisticService } from '@shared/lib';
import { BlockState } from '@shared/ui';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

import { RecommendationsStore } from '../model/recommendations.store';

/** AI recommendations for the account. Apply shows it applied at once and takes it back if the server refuses. */
@Component({
  selector: 'app-recommendations',
  imports: [NgIcon, BlockState, ViewerLock, HlmButtonImports, HlmCardImports, HlmSpinnerImports],
  // Its own OptimisticService: the recommendations' saving state, apart from other blocks' writes.
  providers: [provideIcons({ lucideRocket }), OptimisticService, RecommendationsStore],
  templateUrl: './recommendations.html',
})
export class Recommendations {
  protected readonly store = inject(RecommendationsStore);
  protected readonly canEdit = inject(AuthStore).canEdit;
  protected readonly Status = RecommendationStatus;
}
