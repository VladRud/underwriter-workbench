import { Directive, input } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmCardTitle]',
  exportAs: 'hlmCardTitle',
  host: {
    'data-slot': 'card-title',
    '[attr.data-tone]': 'tone()',
    '[attr.data-weight]': 'weight()',
  },
})
export class HlmCardTitle {
  /** Theme: a coloured title, as on the mockups (Needs Attention yellow, AI recommendations green). */
  public readonly tone = input<'default' | 'success' | 'warning'>('default');
  /** Theme: measured on the mockups. Dashboard block titles are medium, KPI and score card titles light. */
  public readonly weight = input<'light' | 'regular' | 'medium'>('regular');

  constructor() {
    // Theme: card titles are 24px on the mockups, in three weights.
    classes(
      () =>
        'text-2xl font-normal data-[weight=light]:font-light data-[weight=medium]:font-medium data-[tone=success]:text-success data-[tone=warning]:text-warning',
    );
  }
}
