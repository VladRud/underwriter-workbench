import { Directive } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmDropdownMenuSeparator],hlm-dropdown-menu-separator',
  exportAs: 'hlmDropdownMenuSeparator',
  host: { 'data-slot': 'dropdown-menu-separator' },
})
export class HlmDropdownMenuSeparator {
  constructor() {
    // Theme: matches the menu's p-1.5.
    classes(() => 'bg-border -mx-1.5 my-1.5 h-px block');
  }
}
