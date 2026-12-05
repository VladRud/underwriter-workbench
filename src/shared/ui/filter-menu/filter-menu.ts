import { Component, computed, input } from '@angular/core';
import type { FilterControls, FilterSection } from '@shared/lib';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';

import { Pill } from '../pill/pill';

/**
 * The Filter pill of a table toolbar and its menu of checkbox groups, over a table's own filter methods.
 * The pill is filled while a filter of the menu is on; Clear clears only those, so a search box keeps its text.
 */
@Component({
  selector: 'app-filter-menu',
  imports: [Pill, HlmDropdownMenuImports],
  templateUrl: './filter-menu.html',
})
export class FilterMenu {
  readonly table = input.required<FilterControls>();
  readonly sections = input.required<readonly FilterSection[]>();
  protected readonly keys = computed(() => this.sections().map(({ key }) => key));
}
