import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Tone, TONE_TEXT } from '@shared/ui';

import { isSteepRateChange } from '../lib/policy-totals';

/** A rate change in percent, or N/A; a steep increase is red and says so to screen readers. */
@Component({
  selector: 'app-rate-change',
  imports: [DecimalPipe],
  templateUrl: './rate-change.html',
})
export class RateChange {
  readonly change = input.required<number | null>();
  protected readonly steep = computed(() => isSteepRateChange(this.change()));
  protected readonly danger = TONE_TEXT[Tone.Danger];
}
