import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { RovingRow, RovingRows } from './roving-rows';

@Component({
  imports: [RovingRows, RovingRow],
  template: `
    <table appRovingRows>
      <tbody>
        <tr>
          <th>Group</th>
        </tr>
        @for (id of ids(); track id) {
          <tr appRovingRow [id]="'row-' + id" (rowEnter)="entered.set(id)">
            <td><button [id]="'button-' + id">⋮</button></td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
class Host {
  readonly ids = signal([1, 2, 3]);
  readonly entered = signal<number | null>(null);
}

describe('RovingRows', () => {
  const setup = () => {
    const fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    const el = (id: string) => fixture.nativeElement.querySelector(`#${id}`) as HTMLElement;
    // The CDK key manager reads keyCode, which a browser sets and a synthetic event doesn't.
    const keyCodes: Record<string, number> = {
      Enter: 13,
      End: 35,
      Home: 36,
      ArrowUp: 38,
      ArrowDown: 40,
    };
    const press = (target: HTMLElement, key: string, init: KeyboardEventInit = {}) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
      Object.defineProperty(event, 'keyCode', { value: keyCodes[key] });
      target.dispatchEvent(event);
      fixture.detectChanges();
    };
    const tabbable = () =>
      [...fixture.nativeElement.querySelectorAll('tr[tabindex="0"]')].map((tr) => tr.id);
    return { fixture, el, press, tabbable };
  };

  it('keeps one row in the tab order and moves focus with the arrows, Home and End', () => {
    const { el, press, tabbable } = setup();
    expect(tabbable()).toEqual(['row-1']);

    el('row-1').focus();
    press(el('row-1'), 'ArrowDown');
    expect(document.activeElement).toBe(el('row-2'));
    expect(tabbable()).toEqual(['row-2']);

    press(el('row-2'), 'End');
    expect(document.activeElement).toBe(el('row-3'));
    press(el('row-3'), 'Home');
    expect(document.activeElement).toBe(el('row-1'));
  });

  it("fires a plain Enter on the row, and leaves the keys of the row's own buttons alone", () => {
    const { fixture, el, press } = setup();
    el('row-2').focus();
    press(el('row-2'), 'Enter', { ctrlKey: true });
    expect(fixture.componentInstance.entered()).toBeNull();
    press(el('row-2'), 'Enter');
    expect(fixture.componentInstance.entered()).toBe(2);

    fixture.componentInstance.entered.set(null);
    el('button-2').focus();
    press(el('button-2'), 'ArrowDown');
    press(el('button-2'), 'Enter');
    expect(document.activeElement).toBe(el('button-2'));
    expect(fixture.componentInstance.entered()).toBeNull();
  });

  it('puts the first row back in the tab order when the active one goes', () => {
    const { fixture, el, tabbable } = setup();
    el('row-3').focus();
    fixture.detectChanges();
    expect(tabbable()).toEqual(['row-3']);

    fixture.componentInstance.ids.set([1, 2]);
    fixture.detectChanges();
    expect(tabbable()).toEqual(['row-1']);
  });
});
