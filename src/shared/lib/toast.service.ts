import { Injectable } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';

/** Thin wrapper over sonner, so callers and tests don't depend on the global `toast()`. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  success(message: string): void {
    toast.success(message);
  }

  error(message: string): void {
    toast.error(message);
  }
}
