import { Component, input } from '@angular/core';

import { Tone, TONE_GRADIENT } from '../tone';

export interface Bar {
  label: string;
  /** 0–100. */
  value: number;
  /** Written after the label, e.g. "71.4%". */
  valueLabel: string;
  /** A secondary row: its text is muted (e.g. the market next to the account's own score). */
  muted?: boolean;
}

/** Bars on a track, each followed by "label: value". The text carries the numbers; the bars only picture them. */
@Component({
  selector: 'app-bar-list',
  templateUrl: './bar-list.html',
})
export class BarList {
  readonly bars = input.required<readonly Bar[]>();
  /** `md`: 22px bars 34px apart (exposure); `sm`: 16px bars 25px apart (position), as measured on the mockup. */
  readonly size = input<'sm' | 'md'>('md');
  protected readonly fill = TONE_GRADIENT[Tone.Info];
}
