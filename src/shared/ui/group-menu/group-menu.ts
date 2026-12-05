import { Component, input, output } from '@angular/core';
import type { GroupOption } from '@shared/lib';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';

import { Pill } from '../pill/pill';

/** The Group pill of a table toolbar and its menu: None or one of the table's group fields. Filled while grouped. */
@Component({
  selector: 'app-group-menu',
  imports: [Pill, HlmDropdownMenuImports],
  templateUrl: './group-menu.html',
})
export class GroupMenu<K extends string> {
  readonly options = input.required<readonly GroupOption<K>[]>();
  /** The field the rows are grouped by; `null` for none. */
  readonly value = input.required<K | null>();
  readonly valueChange = output<K | null>();
}
