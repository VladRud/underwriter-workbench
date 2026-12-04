import { Component, computed, input } from '@angular/core';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';

import { winnability } from '../lib/levels';

/** Dots and a label for a 0–100 winnability score. The label carries the meaning; the dots repeat it. */
@Component({
  selector: 'app-winnability-badge',
  imports: [HlmBadgeImports],
  templateUrl: './winnability-badge.html',
})
export class WinnabilityBadge {
  readonly score = input.required<number>();
  protected readonly view = computed(() => winnability(this.score()));
  protected readonly slots = [1, 2, 3, 4];
}
