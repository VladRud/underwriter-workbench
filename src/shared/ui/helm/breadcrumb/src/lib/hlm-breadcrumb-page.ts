import { Directive } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmBreadcrumbPage]',
  exportAs: 'hlmBreadcrumbPage',
  host: {
    'data-slot': 'breadcrumb-page',
    role: 'link',
    'aria-disabled': 'true',
    'aria-current': 'page',
  },
})
export class HlmBreadcrumbPage {
  constructor() {
    // Theme: the current page is blue on the mockup; a long name wraps instead of widening the page.
    classes(() => 'text-info font-normal wrap-anywhere');
  }
}
