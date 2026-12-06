import { Component, computed, input } from '@angular/core';
import { DotScale } from '@shared/ui/dot-scale';

import { winnability } from '../lib/levels';

/** 1–4 dots for a 0–100 winnability score. Decorative: the level is always written next to them. */
@Component({
  selector: 'app-winnability-dots',
  imports: [DotScale],
  templateUrl: './winnability-dots.html',
})
export class WinnabilityDots {
  readonly score = input.required<number>();
  protected readonly dots = computed(() => winnability(this.score()).dots);
}
