import { Directive } from '@angular/core';
import { BrnAutocompleteContent } from '@spartan-ng/brain/autocomplete';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmAutocompleteContent],hlm-autocomplete-content',
  exportAs: 'hlmAutocompleteContent',
  hostDirectives: [BrnAutocompleteContent],
})
export class HlmAutocompleteContent {
  constructor() {
    // Theme: a card's colour, border and rounding, as the dropdown menus.
    classes(
      () =>
        'bg-card text-card-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-border max-h-72 min-w-36 overflow-hidden rounded-2xl shadow-lg ring-1 duration-100 group/autocomplete-content flex w-(--brn-autocomplete-width) flex-col p-0',
    );
  }
}
