import { Component, input } from '@angular/core';

import type { Bar } from '../bar-list/bar-list';
import { Tone, TONE_GRADIENT, TONE_TEXT } from '../tone';

/** A numbered list of labelled bars in one tone, e.g. the factors behind a score. The text carries the numbers. */
@Component({
  selector: 'app-ranked-bar-list',
  templateUrl: './ranked-bar-list.html',
})
export class RankedBarList {
  readonly bars = input.required<readonly Bar[]>();
  readonly tone = input.required<Tone>();
  protected readonly text = TONE_TEXT;
  protected readonly fill = TONE_GRADIENT;
}
