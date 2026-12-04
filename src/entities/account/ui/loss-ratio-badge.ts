import { Component, computed, input } from '@angular/core';
import { TONE_BADGE } from '@shared/ui';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';

import { lossRatioTone } from '../lib/levels';

/** The loss ratio coloured against the account's target; the target is read out to screen readers. */
@Component({
  selector: 'app-loss-ratio-badge',
  imports: [HlmBadgeImports],
  templateUrl: './loss-ratio-badge.html',
})
export class LossRatioBadge {
  readonly lossRatio = input.required<number>();
  readonly target = input.required<number>();
  protected readonly variant = computed(
    () => TONE_BADGE[lossRatioTone(this.lossRatio(), this.target())],
  );
}
