import { Directive } from '@angular/core';
import { BrnFieldControlDescribedBy } from '@spartan-ng/brain/field';
import { BrnTextarea } from '@spartan-ng/brain/textarea';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmTextarea]',
  exportAs: 'hlmTextarea',
  hostDirectives: [
    { directive: BrnTextarea, inputs: ['id', 'forceInvalid', 'aria-invalid'] },
    { directive: BrnFieldControlDescribedBy, inputs: ['aria-describedby'] },
  ],
  host: { 'data-slot': 'textarea' },
})
export class HlmTextarea {
  constructor() {
    // Theme: filled and borderless like the inputs, with a large radius (a pill would not fit several lines).
    // The error ring follows aria-invalid.
    classes(
      () =>
        'border-transparent dark:bg-muted focus-visible:border-ring focus-visible:ring-ring/50 rounded-2xl border aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/40 bg-transparent px-2.5 py-2 text-base shadow-xs transition-[color,box-shadow] focus-visible:ring-3 placeholder:text-muted-foreground flex field-sizing-content min-h-16 w-full outline-none disabled:cursor-not-allowed disabled:opacity-50',
    );
  }
}
