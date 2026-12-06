import { Directive, input } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmSkeleton],hlm-skeleton',
  exportAs: 'hlmSkeleton',
  host: {
    'data-slot': 'skeleton',
  },
})
export class HlmSkeleton {
  /**
   * Theme: `text` stands in for a word or number inside a line of text. It holds a stand-in of similar length in
   * transparent ink, inline, so the line keeps its length; if it wraps, each line gets its own rounded bar.
   */
  public readonly variant = input<'block' | 'text'>('block');

  constructor() {
    // Theme: placeholders are pills, like the inputs, pills and lines they stand in for.
    classes(() =>
      this.variant() === 'text'
        ? 'bg-muted text-transparent rounded-md box-decoration-clone motion-safe:animate-pulse'
        : 'bg-muted rounded-full block motion-safe:animate-pulse',
    );
  }
}
