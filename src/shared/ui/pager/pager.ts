import { Component, input, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';

/** "Previous · Page 2 of 5 · Next". Knows nothing about the list; hidden on the only page there is. */
@Component({
  selector: 'app-pager',
  imports: [HlmButtonImports],
  templateUrl: './pager.html',
})
export class Pager {
  readonly page = input.required<number>();
  readonly pageCount = input.required<number>();
  /** Names the navigation landmark, e.g. "Account pages". */
  readonly label = input.required<string>();
  /** The page the user asked for; the buttons are off at the edges. */
  readonly pageChange = output<number>();

  /** From a page past the end (an old link), Previous goes to the last page there is. */
  protected previous(): void {
    this.pageChange.emit(Math.min(this.page() - 1, this.pageCount()));
  }
}
