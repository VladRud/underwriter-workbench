import { DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/** What can take focus inside a block, in page order. */
const FOCUSABLE = 'input, button:not([disabled]), a[href], [tabindex="0"]';

/**
 * Keeps keyboard focus in a block when the element that had it leaves the page (a deleted row, a task the
 * filter hides): focus goes to the block's first focusable element instead of falling to the page.
 */
@Directive({
  selector: '[appFocusFallback]',
  host: { '(focusin)': 'last = $event.target' },
})
export class FocusFallback {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** The element inside the block that had focus last. */
  protected last: EventTarget | null = null;

  constructor() {
    const observer = new MutationObserver(() => requestAnimationFrame(() => this.restore()));
    observer.observe(this.host, { childList: true, subtree: true });
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }

  private restore(): void {
    const lost = this.last instanceof HTMLElement && !this.last.isConnected;
    if (lost && document.activeElement === document.body) {
      this.last = null;
      this.host.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    }
  }
}
