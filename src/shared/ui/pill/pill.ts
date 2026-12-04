import { booleanAttribute, Directive, input } from '@angular/core';
import { BrnButton } from '@spartan-ng/brain/button';
import { buttonVariants } from '@spartan-ng/helm/button';
import { classes } from '@spartan-ng/helm/utils';

/**
 * A pill-shaped helm button, as on the mockups: filled when `active`, outlined otherwise.
 * Used for the main nav, tab triggers and toolbar buttons.
 */
@Directive({
  selector: 'button[appPill], a[appPill]',
  hostDirectives: [{ directive: BrnButton, inputs: ['disabled'] }],
  host: { 'data-slot': 'button' },
})
export class Pill {
  readonly active = input(false, { transform: booleanAttribute });
  readonly size = input<'sm' | 'lg'>('sm');

  constructor() {
    classes(() => [
      buttonVariants({ variant: this.active() ? 'default' : 'outline', size: this.size() }),
      'rounded-full',
    ]);
  }
}
