import { Component, input } from '@angular/core';

/** A large figure with an optional note next to it ("25%" "vs 42% target"); more lines can be projected under it. */
@Component({
  selector: 'app-metric',
  templateUrl: './metric.html',
  host: { class: 'flex flex-col gap-3' },
})
export class Metric {
  readonly value = input.required<string>();
  readonly note = input<string>();
}
