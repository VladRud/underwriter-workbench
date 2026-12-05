import { Injectable } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';

/** Thin wrapper over sonner, so callers and tests don't depend on the global `toast()`. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  /** `action` adds a button to the toast (e.g. "Open" for what was just created). */
  success(message: string, action?: { label: string; onClick: () => void }): void {
    toast.success(message, action && { action });
  }

  error(message: string): void {
    toast.error(message);
  }
}
