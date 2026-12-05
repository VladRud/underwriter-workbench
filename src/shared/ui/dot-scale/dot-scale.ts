import { Component, computed, input } from '@angular/core';

/** A score as filled dots out of `max` ("●●●○"). Decorative: the value is always written next to it. */
@Component({
  selector: 'app-dot-scale',
  templateUrl: './dot-scale.html',
  host: { class: 'flex gap-1', 'aria-hidden': 'true' },
})
export class DotScale {
  readonly value = input.required<number>();
  readonly max = input(4);
  protected readonly slots = computed(() => Array.from({ length: this.max() }, (_, i) => i + 1));
}
