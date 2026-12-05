import { Directive } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmSkeleton],hlm-skeleton',
  exportAs: 'hlmSkeleton',
  host: {
    'data-slot': 'skeleton',
  },
})
export class HlmSkeleton {
  constructor() {
    // Theme: placeholders are pills, like the inputs, pills and lines they stand in for.
    classes(() => 'bg-muted rounded-full block motion-safe:animate-pulse');
  }
}
