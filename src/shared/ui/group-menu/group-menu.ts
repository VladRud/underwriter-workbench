import { Component, input } from '@angular/core';
import type { GroupControls, GroupOption } from '@shared/lib';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';

import { Pill } from '../pill/pill';

/** The Group pill of a table toolbar and its menu: None or one of the table's group fields. Filled while grouped. */
@Component({
  selector: 'app-group-menu',
  imports: [Pill, HlmDropdownMenuImports],
  templateUrl: './group-menu.html',
})
export class GroupMenu {
  readonly table = input.required<GroupControls>();
  readonly options = input.required<readonly GroupOption[]>();
}
