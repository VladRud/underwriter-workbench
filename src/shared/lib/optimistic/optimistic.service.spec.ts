import { type ResourceStatus, signal, type WritableResource } from '@angular/core';
import { Subject } from 'rxjs';

import { OptimisticService } from './optimistic.service';

interface Item {
  id: number;
  name: string;
}

/** Just what the service uses of a resource. */
function listResource(items: Item[]) {
  const status = signal<ResourceStatus>('resolved');
  const value = signal(items);
  const resource = {
    value: Object.assign(() => value(), { set: (next: Item[]) => value.set(next) }),
    hasValue: () => true,
    isLoading: () => status() === 'loading',
  };
  return Object.assign(resource as unknown as WritableResource<Item[]>, { status, raw: value });
}

const names = (list: WritableResource<Item[]>) =>
  list.value().map((item) => `${item.id}:${item.name}`);

describe('OptimisticService', () => {
  it('changes an item at once, marks it pending, and keeps the change once saved', async () => {
    const list = listResource([{ id: 1, name: 'a' }]);
    const writes = new OptimisticService(list);
    const server = new Subject<Item>();

    const saved = writes.patch(1, { name: 'A' }, server);
    expect(names(list)).toEqual(['1:A']);
    expect(writes.isPending(1)).toBe(true);

    server.next({ id: 1, name: 'A' });
    expect(await saved).toBe(true);
    expect(writes.isPending(1)).toBe(false);
  });

  it('takes back only the refused change; other writes made meanwhile stay', async () => {
    const list = listResource([
      { id: 1, name: 'a' },
      { id: 2, name: 'b' },
    ]);
    const writes = new OptimisticService(list);
    const failing = new Subject<Item>();
    const passing = new Subject<Item>();

    const first = writes.patch(1, { name: 'A' }, failing);
    const second = writes.patch(2, { name: 'B' }, passing);
    passing.next({ id: 2, name: 'B' });
    await second;
    failing.error(new Error('500'));

    expect(await first).toBe(false);
    expect(names(list)).toEqual(['1:a', '2:B']);
  });

  it('adds under a temporary id, swaps in the saved item, and drops only its own row on a refusal', async () => {
    const list = listResource([]);
    const writes = new OptimisticService(list);
    const ok = new Subject<Item>();
    const refused = new Subject<Item>();

    const first = writes.add({ name: 'x' }, ok);
    const second = writes.add({ name: 'y' }, refused);
    expect(names(list)).toEqual(['-1:x', '-2:y']);

    ok.next({ id: 7, name: 'x' });
    await first;
    refused.error(new Error('409'));
    expect(await second).toBe(false);
    expect(names(list)).toEqual(['7:x']);
  });

  it('removes an item only once the server confirms, and keeps it when refused', async () => {
    const list = listResource([
      { id: 1, name: 'a' },
      { id: 2, name: 'b' },
    ]);
    const writes = new OptimisticService(list);
    const ok = new Subject<void>();
    const refused = new Subject<void>();

    const removed = writes.remove(1, ok);
    expect(names(list)).toEqual(['1:a', '2:b']);
    expect(writes.isPending(1)).toBe(true);
    ok.next();
    await removed;
    expect(names(list)).toEqual(['2:b']);

    const kept = writes.remove(2, refused);
    refused.error(new Error('500'));
    expect(await kept).toBe(false);
    expect(names(list)).toEqual(['2:b']);
  });

  it('leaves a list that loaded anew meanwhile alone (another account)', async () => {
    const list = listResource([{ id: 1, name: 'a' }]);
    const writes = new OptimisticService(list);
    const server = new Subject<Item>();

    const saved = writes.patch(1, { name: 'A' }, server);
    list.raw.set([{ id: 5, name: 'other' }]);
    server.error(new Error('500'));

    expect(await saved).toBe(false);
    expect(names(list)).toEqual(['5:other']);
  });
});
