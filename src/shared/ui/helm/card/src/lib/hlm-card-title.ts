import { Directive, input } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmCardTitle]',
  exportAs: 'hlmCardTitle',
  host: { 'data-slot': 'card-title', '[attr.data-tone]': 'tone()' },
})
export class HlmCardTitle {
  /** Theme: a coloured title, as on the mockups (Needs Attention yellow, AI recommendations green). */
  public readonly tone = input<'default' | 'success' | 'warning'>('default');

  constructor() {
    // Theme: card titles are 24px regular on the mockups.
    classes(
      () =>
        'text-2xl font-normal data-[tone=success]:text-success data-[tone=warning]:text-warning',
    );
  }
}
