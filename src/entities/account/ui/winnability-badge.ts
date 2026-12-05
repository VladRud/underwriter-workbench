import { Component, computed, input } from '@angular/core';
import { type BadgeVariants, HlmBadgeImports } from '@spartan-ng/helm/badge';

import { winnability } from '../lib/levels';
import { WinnabilityDots } from './winnability-dots';

/** Dots and a label for a 0–100 winnability score. The label carries the meaning; the dots repeat it. */
@Component({
  selector: 'app-winnability-badge',
  imports: [WinnabilityDots, HlmBadgeImports],
  templateUrl: './winnability-badge.html',
})
export class WinnabilityBadge {
  readonly score = input.required<number>();
  readonly size = input<BadgeVariants['size']>('default');
  protected readonly level = computed(() => winnability(this.score()).level);
}
