import { Component, input } from '@angular/core';

import { CheckMark } from '../check-mark/check-mark';

/** A row of steps: the ones before `current` are done, `current` is marked with `aria-current="step"`. */
@Component({
  selector: 'app-stepper',
  imports: [CheckMark],
  templateUrl: './stepper.html',
})
export class Stepper {
  readonly steps = input.required<readonly string[]>();
  /** Index of the current step. */
  readonly current = input.required<number>();
}
