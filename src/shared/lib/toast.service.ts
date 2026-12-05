import { Injectable } from '@angular/core';

/**
 * Thin wrapper over sonner, so callers and tests don't depend on the global `toast()`.
 * Sonner loads with the first toast, not with the app: no toast shows before the app has started anyway.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly sonner = () => import('@spartan-ng/brain/sonner');

  /** `action` adds a button to the toast (e.g. "Open" for what was just created). */
  success(message: string, action?: { label: string; onClick: () => void }): void {
    void this.sonner().then(({ toast }) => toast.success(message, action && { action }));
  }

  error(message: string): void {
    void this.sonner().then(({ toast }) => toast.error(message));
  }
}
