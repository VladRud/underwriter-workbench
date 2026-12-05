import { Directive } from '@angular/core';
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
  constructor() {
    // Theme: inputs are borderless filled pills with 16px text on the mockups: 28 tall in toolbars, 36 in forms.
    // No vertical padding: the 24px line must fit the 28px pill, or the text sits on its bottom edge.
    // Theme: the error ring follows aria-invalid, which brain sets by the app's ErrorStateMatcher (changed and left).
    classes(
      () =>
        'dark:bg-muted border-transparent focus-visible:border-ring focus-visible:ring-ring/50 h-7 in-[form]:h-9 rounded-full border aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/40 bg-transparent px-4 py-0 text-base shadow-xs transition-[color,box-shadow] file:h-7 file:text-sm file:font-medium focus-visible:ring-3 file:text-foreground placeholder:text-muted-foreground w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
    );
  }
}
