import { signal, type WritableResource } from '@angular/core';
import { firstValueFrom, type Observable } from 'rxjs';

/**
 * Writes to one list resource, made by the store that owns the list (`new OptimisticService(this.policies)`).
 * A change shows at once and the item is pending (a loader in the UI) until the server answers; a refusal takes
 * back only that change. The error toast comes from the error interceptor. Each method resolves to whether it saved.
 */
export class OptimisticService<T extends { id: number }> {
  private readonly pendingIds = signal<ReadonlySet<number>>(new Set());
  /** Ids for added items until the server gives theirs: negative, so they never clash with real ones. */
  private nextTempId = -1;

  constructor(private readonly list: WritableResource<T[]>) {}

  isPending(id: number): boolean {
    return this.pendingIds().has(id);
  }

  /** Changes one item at once; a refusal puts that item back as it was. */
  patch(id: number, changes: Partial<T>, request: Observable<unknown>): Promise<boolean> {
    const before = this.find(id);
    if (!before) return Promise.resolve(false);
    return this.write(
      id,
      () => this.replace(id, { ...before, ...changes }),
      request,
      () => undefined,
      () => this.replace(id, before),
    );
  }

  /** Adds the item at once under a temporary id; the server's item replaces it, a refusal takes it out. */
  add(item: Omit<T, 'id'>, request: Observable<T>): Promise<boolean> {
    const id = this.nextTempId--;
    return this.write(
      id,
      () => this.set([...this.items(), { ...item, id } as T]),
      request,
      (saved) => this.replace(id, saved),
      () => this.drop(id),
    );
  }

  /** Keeps the item, pending, until the server confirms, then takes it out; a refusal leaves it. */
  remove(id: number, request: Observable<unknown>): Promise<boolean> {
    return this.write(
      id,
      () => undefined,
      request,
      () => this.drop(id),
      () => undefined,
    );
  }

  private async write<R>(
    id: number,
    apply: () => void,
    request: Observable<R>,
    settle: (saved: R) => void,
    rollback: () => void,
  ): Promise<boolean> {
    if (!this.list.hasValue()) return false;
    this.setPending(id, true);
    apply();
    try {
      const saved = await firstValueFrom(request);
      settle(saved);
      return true;
    } catch {
      rollback();
      return false;
    } finally {
      this.setPending(id, false);
    }
  }

  private items(): T[] {
    return this.list.hasValue() ? this.list.value() : [];
  }

  private find(id: number): T | undefined {
    return this.items().find((item) => item.id === id);
  }

  /**
   * Swaps the item with that id. Does nothing when it isn't in the list: the list loaded anew meanwhile (another
   * account), and a late answer must not touch it. A list still loading is never written either (that would cancel it).
   */
  private replace(id: number, item: T): void {
    if (this.find(id))
      this.set(this.items().map((current) => (current.id === id ? item : current)));
  }

  /** Takes the item with that id out; like `replace`, does nothing when it isn't there. */
  private drop(id: number): void {
    if (this.find(id)) this.set(this.items().filter((current) => current.id !== id));
  }

  private set(items: T[]): void {
    if (!this.list.isLoading()) this.list.value.set(items);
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
