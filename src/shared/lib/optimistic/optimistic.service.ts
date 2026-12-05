import { Injectable, type WritableResource } from '@angular/core';
import { firstValueFrom, type Observable } from 'rxjs';

/**
 * Optimistic writes to a list resource: the change shows at once, and a failed request puts the list back.
 * The error toast comes from the error interceptor. Stateless, so it lives in root.
 */
@Injectable({ providedIn: 'root' })
export class OptimisticService {
  /**
   * Shows `change` at once, then sends `request`. On success `settle` may put the server's answer in
   * (a new item gets its real id); on failure the list goes back to what it was. Resolves to whether it was saved.
   *
   * A list that loaded anew meanwhile (the page moved to another account) is left alone: a value written here
   * stays `local` until the next load.
   */
  /** Changes one item of the list (found by id) at once; see `update`. */
  patch<T extends { id: number }>(
    list: WritableResource<T[]>,
    id: number,
    changes: Partial<T>,
    request: Observable<unknown>,
  ): Promise<boolean> {
    const change = (items: T[]) =>
      items.map((item) => (item.id === id ? { ...item, ...changes } : item));
    return this.update(list, change, request);
  }

  async update<T, R>(
    list: WritableResource<T[]>,
    change: (items: T[]) => T[],
    request: Observable<R>,
    settle?: (items: T[], saved: R) => T[],
  ): Promise<boolean> {
    const before = list.value();
    list.value.update(change);
    try {
      const saved = await firstValueFrom(request);
      if (settle && list.status() === 'local') list.value.update((items) => settle(items, saved));
      return true;
    } catch {
      // shortcut: puts back the whole list, so a write that succeeded meanwhile also goes back on screen
      // (not on the server) until the next load; fine while one user clicks one thing at a time.
      if (list.status() === 'local') list.value.set(before);
      return false;
    }
  }
}
