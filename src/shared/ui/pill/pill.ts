import { booleanAttribute, Directive, input } from '@angular/core';
import { BrnButton } from '@spartan-ng/brain/button';
import { buttonVariants } from '@spartan-ng/helm/button';
import { classes } from '@spartan-ng/helm/utils';

/** Heights from the mockups: filter tabs 32, quick actions 40, nav 48; `icon` is a 24px round icon button (row ⋮). */
const SIZES = {
  sm: { button: 'sm', extra: '' },
  md: { button: 'lg', extra: '' },
  lg: { button: 'lg', extra: 'h-12 gap-2.5 px-4 [&_ng-icon]:text-[length:--spacing(5.5)]' },
  icon: { button: 'icon-xs', extra: '' },
} as const;

/** The look when not active: dark (`tab`: nav, filters), blue-outlined (`tool`: toolbars), or a light ring (`ring`: row ⋮). */
const INACTIVE = { tab: 'outline', tool: 'tool', ring: 'ring' } as const;

/**
 * A pill-shaped helm button, as on the mockups: filled when `active`, otherwise as `variant` says.
 * Used for the main nav, tab triggers, toolbar, action and row buttons.
 */
@Directive({
  selector: 'button[appPill], a[appPill]',
  hostDirectives: [{ directive: BrnButton, inputs: ['disabled'] }],
  host: { 'data-slot': 'button' },
})
export class Pill {
  readonly active = input(false, { transform: booleanAttribute });
  readonly size = input<keyof typeof SIZES>('sm');
  readonly variant = input<'tab' | 'tool' | 'ring'>('tab');

  constructor() {
    classes(() => [
      buttonVariants({
        variant: this.active() ? 'default' : INACTIVE[this.variant()],
        size: SIZES[this.size()].button,
      }),
      SIZES[this.size()].extra,
      'rounded-full',
    ]);
  }
}
