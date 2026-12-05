import { Component, computed, input } from '@angular/core';

import { winnability } from '../lib/levels';

/** 1–4 filled dots for a 0–100 winnability score. Decorative: the level is always written next to them. */
@Component({
  selector: 'app-winnability-dots',
  templateUrl: './winnability-dots.html',
  host: { class: 'flex gap-1', 'aria-hidden': 'true' },
})
export class WinnabilityDots {
  readonly score = input.required<number>();
  protected readonly dots = computed(() => winnability(this.score()).dots);
  protected readonly slots = [1, 2, 3, 4];
}
