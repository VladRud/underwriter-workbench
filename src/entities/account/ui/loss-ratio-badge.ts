import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { TONE_BADGE } from '@shared/ui';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';

import { lossRatioTone } from '../lib/levels';

/** The loss ratio coloured against the account's target; the target is read out to screen readers. */
@Component({
  selector: 'app-loss-ratio-badge',
  imports: [DecimalPipe, HlmBadgeImports],
  templateUrl: './loss-ratio-badge.html',
})
export class LossRatioBadge {
  /** `null` (no loss history yet) shows N/A. */
  readonly lossRatio = input.required<number | null>();
  readonly target = input.required<number>();
  protected readonly variant = computed(() => {
    const lossRatio = this.lossRatio();
    return lossRatio === null ? null : TONE_BADGE[lossRatioTone(lossRatio, this.target())];
  });
}
