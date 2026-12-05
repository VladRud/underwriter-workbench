import { booleanAttribute, Directive, input } from '@angular/core';
import { BrnButton } from '@spartan-ng/brain/button';
import { buttonVariants } from '@spartan-ng/helm/button';
import { classes } from '@spartan-ng/helm/utils';

/**
 * Sizes from the mockups: filter tabs 32 tall, quick actions and Reply 40 (at least 120 wide), nav 48 (24px icons), toolbar buttons 28 tall and
 * at least 100 wide; `icon` is a 24px round icon button with a 14px icon (row ⋮).
 */
const SIZES = {
  sm: { button: 'sm', extra: '' },
  md: { button: 'lg', extra: 'min-w-30' },
  toolbar: { button: 'sm', extra: 'h-7 min-w-25' },
  lg: { button: 'lg', extra: "h-12 gap-2.5 px-4 [&_ng-icon:not([class*='text-'])]:text-2xl" },
  /** A round 48px arrow next to the nav pills. */
  'icon-lg': { button: 'icon-lg', extra: 'size-12' },
  icon: {
    button: 'icon-xs',
    extra: "[&_ng-icon:not([class*='text-'])]:text-[length:--spacing(3.5)]",
  },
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
      // The nav pills (lg): an inactive one has a blue icon, as on the mockup.
      !this.active() && this.size() === 'lg' && '[&_ng-icon]:text-chart-1',
      'rounded-full',
    ]);
  }
}
