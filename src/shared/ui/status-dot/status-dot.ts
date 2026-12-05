import { Component, input } from '@angular/core';

import { Tone, TONE_BG } from '../tone';

/** A coloured dot before a label. The label carries the meaning; the colour only repeats it. */
@Component({
  selector: 'app-status-dot',
  templateUrl: './status-dot.html',
  host: {
    class: 'inline-flex items-start gap-2',
    '[class]': "size() === 'lg' ? 'text-base' : 'text-sm'",
  },
})
export class StatusDot {
  readonly tone = input.required<Tone>();
  /** A 10px dot with a 14px label (table statuses) by default; `lg` is a 16px dot with 16px text (a news item). */
  readonly size = input<'default' | 'lg'>('default');
  protected readonly bg = TONE_BG;
}
