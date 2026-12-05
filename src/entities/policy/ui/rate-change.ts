import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Tone, TONE_TEXT } from '@shared/ui';

import { isSteepRateChange, rateChange } from '../lib/rate-change';

/** Renewal against expiring premium as a rate change in percent, or N/A; a steep increase is red and says so to screen readers. */
@Component({
  selector: 'app-rate-change',
  imports: [DecimalPipe],
  templateUrl: './rate-change.html',
})
export class RateChange {
  readonly premium = input.required<number>();
  readonly expiringPremium = input.required<number>();
  protected readonly change = computed(() => rateChange(this.premium(), this.expiringPremium()));
  protected readonly steep = computed(() => isSteepRateChange(this.change()));
  protected readonly danger = TONE_TEXT[Tone.Danger];
}
