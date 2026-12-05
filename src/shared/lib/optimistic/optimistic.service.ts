import { Injectable, signal, type WritableResource } from '@angular/core';
import { firstValueFrom, type Observable } from 'rxjs';

/**
 * Writes to a list resource: the change shows at once, and a failed request puts the list back.
 * The error toast comes from the error interceptor.
 *
 * It remembers which items are being saved (`isPending`), so the UI can show a loader on them. Ids are only unique
 * within one list, so every block or page that writes provides its own instance (`providers: [OptimisticService]`).
 */
@Injectable()
export class OptimisticService {
  private readonly pendingIds = signal<ReadonlySet<number>>(new Set());

  /** Whether the item is being saved. */
  isPending(id: number): boolean {
    return this.pendingIds().has(id);
  }

  /** Changes one item of the list (found by id) at once; see `update`. */
  patch<T extends { id: number }>(
    list: WritableResource<T[]>,
    id: number,
    changes: Partial<T>,
    request: Observable<unknown>,
  ): Promise<boolean> {
    const change = (items: T[]) =>
      items.map((item) => (item.id === id ? { ...item, ...changes } : item));
    return this.update(list, id, change, request);
  }

  /**
   * Shows `change` at once and marks item `id` as being saved, then sends `request`. On success `settle` may put
   * the server's answer in (a new item gets its real id, a deleted one goes); on failure the list goes back to what
   * it was. Resolves to whether it was saved.
   *
   * A list that loaded anew meanwhile (the page moved to another account) is left alone: a value written here
   * stays `local` until the next load.
   */
  async update<T, R>(
    list: WritableResource<T[]>,
    id: number,
    change: (items: T[]) => T[],
    request: Observable<R>,
    settle?: (items: T[], saved: R) => T[],
  ): Promise<boolean> {
    const before = list.value();
    this.setPending(id, true);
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
    } finally {
      this.setPending(id, false);
    }
  }

  private setPending(id: number, on: boolean): void {
    this.pendingIds.update((ids) => {
      const next = new Set(ids);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }
}
