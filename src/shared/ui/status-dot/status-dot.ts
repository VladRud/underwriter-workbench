import { Component, input } from '@angular/core';

import { Tone, TONE_BG } from '../tone';

/** A coloured dot before a label. The label carries the meaning; the colour only repeats it. */
@Component({
  selector: 'app-status-dot',
  templateUrl: './status-dot.html',
  host: { class: 'inline-flex items-start gap-2' },
})
export class StatusDot {
  readonly tone = input.required<Tone>();
  protected readonly bg = TONE_BG;
}
