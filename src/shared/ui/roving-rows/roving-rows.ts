import { type FocusableOption, FocusKeyManager } from '@angular/cdk/a11y';
import { hasModifierKey } from '@angular/cdk/keycodes';
import {
  computed,
  contentChildren,
  Directive,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  output,
  signal,
} from '@angular/core';

/**
 * Arrow keys between the rows of a table (roving focus): only one row is in the tab order, ↑ ↓ Home End move
 * focus, Enter fires the row's `rowEnter`. Put `appRovingRows` on the table and `appRovingRow` on each data row;
 * group headings are skipped. The CDK `FocusKeyManager` does the moving.
 */
@Directive({
  selector: '[appRovingRows]',
  host: { '(keydown)': 'onKeydown($event)' },
})
export class RovingRows {
  private readonly rows = contentChildren(
    forwardRef(() => RovingRow),
    { descendants: true },
  );
  private readonly focused = signal<RovingRow | null>(null);
  /** The row in the tab order: the last focused one while it is shown, otherwise the first. */
  readonly active = computed(() => {
    const focused = this.focused();
    return focused && this.rows().includes(focused) ? focused : (this.rows()[0] ?? null);
  });
  private readonly keys = new FocusKeyManager(this.rows, inject(Injector)).withHomeAndEnd();

  /** A row got focus (a click, a card, Tab): it becomes the active row. */
  focusedRow(row: RovingRow): void {
    this.focused.set(row);
    this.keys.updateActiveItem(row);
  }

  protected onKeydown(event: KeyboardEvent): void {
    // Keys pressed on a row's own buttons (the ⋮ menu) are theirs.
    const row = this.rows().find((r) => r.element === event.target);
    if (!row) return;
    if (event.key === 'Enter' && !hasModifierKey(event)) {
      row.rowEnter.emit();
      event.preventDefault();
      return;
    }
    this.keys.onKeydown(event);
  }
}

/** A data row; `#row="appRovingRow"` gives its `active()`, for the row's own buttons to be in the tab order only then. */
@Directive({
  selector: 'tr[appRovingRow]',
  exportAs: 'appRovingRow',
  host: {
    '[tabIndex]': 'active() ? 0 : -1',
    '(focus)': 'table.focusedRow(this)',
  },
})
export class RovingRow implements FocusableOption {
  protected readonly table = inject(RovingRows);
  readonly element: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  /** Whether this is the row in the tab order. */
  readonly active = computed(() => this.table.active() === this);
  /** Enter on the row. */
  readonly rowEnter = output();

  focus(): void {
    this.element.focus();
  }
}
