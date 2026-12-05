import { Component, inject } from '@angular/core';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';

import { AuthStore } from '../model/auth.store';

/**
 * Wraps a write action (Apply, Reply): for a viewer it explains in a tooltip why the action is off.
 * The action disables itself with `AuthStore.canEdit`; a disabled button gets no pointer or focus events,
 * so the wrapper is what a viewer hovers and tabs to.
 */
@Component({
  selector: 'app-viewer-lock',
  imports: [HlmTooltipImports],
  templateUrl: './viewer-lock.html',
  host: { class: 'inline-flex' },
})
export class ViewerLock {
  protected readonly canEdit = inject(AuthStore).canEdit;
  protected readonly hint = "Viewers can't make changes. Switch to underwriter in the avatar menu.";
}
