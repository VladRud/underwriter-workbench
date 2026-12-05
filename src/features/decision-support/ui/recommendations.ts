import { Component, inject } from '@angular/core';
import { type Recommendation, RecommendationStatus } from '@entities/recommendation';
import { AuthStore, VIEWER_HINT } from '@entities/session';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRocket } from '@ng-icons/lucide';
import { BlockState } from '@shared/ui';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';

import { RecommendationsStore } from '../model/recommendations.store';

/** AI recommendations for the account. Apply shows it applied at once and takes it back if the server refuses. */
@Component({
  selector: 'app-recommendations',
  imports: [
    NgIcon,
    BlockState,
    HlmButtonImports,
    HlmCardImports,
    HlmSpinnerImports,
    HlmTooltipImports,
  ],
  providers: [provideIcons({ lucideRocket }), RecommendationsStore],
  templateUrl: './recommendations.html',
})
export class Recommendations {
  protected readonly store = inject(RecommendationsStore);
  protected readonly canEdit = inject(AuthStore).canEdit;
  protected readonly Status = RecommendationStatus;
  protected readonly viewerHint = VIEWER_HINT;

  /** Off for a viewer, once applied, and while it saves (the button stays focusable, so the click is checked here). */
  protected apply(item: Recommendation): void {
    const off = !this.canEdit() || item.status === RecommendationStatus.Applied;
    if (!off && !this.store.isPending(item.id)) void this.store.apply(item.id);
  }
}
