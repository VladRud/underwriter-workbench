import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowRight } from '@ng-icons/lucide';
import { buttonVariants } from '@spartan-ng/helm/button';
import { classes } from '@spartan-ng/helm/utils';

/** A "See more →" link, as on the mockups: blue text inline with the text around it and an arrow. A button may look the same (it opens a dialog). */
@Component({
  // An attribute selector, so the link stays a real <a> with its own routerLink (or a real button).
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'a[appMoreLink], button[appMoreLink]',
  imports: [NgIcon],
  providers: [provideIcons({ lucideArrowRight })],
  templateUrl: './more-link.html',
})
export class MoreLink {
  constructor() {
    classes(() => [buttonVariants({ variant: 'link', size: 'inline' }), 'self-start']);
  }
}
