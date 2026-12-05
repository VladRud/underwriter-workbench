import { Directive, input } from '@angular/core';
import { BrnFieldControlDescribedBy } from '@spartan-ng/brain/field';
import { BrnInput } from '@spartan-ng/brain/input';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmInput]',
  exportAs: 'hlmInput',
  hostDirectives: [
    { directive: BrnInput, inputs: ['id', 'forceInvalid', 'aria-invalid'] },
    { directive: BrnFieldControlDescribedBy, inputs: ['aria-describedby'] },
  ],
  host: { 'data-slot': 'input' },
})
export class HlmInput {
  /** Theme: `toolbar` is the 28 × 256 search pill of the mockups, `form` a 36px field as wide as its column. */
  public readonly size = input<'toolbar' | 'form'>('form');

  constructor() {
    // Theme: borderless filled pills with 16px text; no vertical padding, so the 24px line fits the 28px pill.
    // The error ring follows aria-invalid.
    classes(() => [
      this.size() === 'toolbar' ? 'h-7 w-64' : 'h-9 w-full',
      'dark:bg-muted border-transparent focus-visible:border-ring focus-visible:ring-ring/50 rounded-full border aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/40 bg-transparent px-4 py-0 text-base shadow-xs transition-[color,box-shadow] file:h-7 file:text-sm file:font-medium focus-visible:ring-3 file:text-foreground placeholder:text-muted-foreground min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
    ]);
  }
}
