import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideCircleDashed } from '@ng-icons/lucide';

/** A green check for something done, a dashed circle otherwise. Decorative: the text next to it says which. */
@Component({
  selector: 'app-check-mark',
  imports: [NgIcon],
  providers: [provideIcons({ lucideCircleCheck, lucideCircleDashed })],
  templateUrl: './check-mark.html',
  // The strokes stay 2px at any size, as on the mockup (lucide would scale them with the icon).
  host: {
    class: 'inline-grid [&_svg_*]:[vector-effect:non-scaling-stroke]',
    'aria-hidden': 'true',
  },
})
export class CheckMark {
  readonly done = input.required<boolean>();
  /** Any CSS length, e.g. "2.25rem" for the stepper. */
  readonly size = input('1.25rem');
}
