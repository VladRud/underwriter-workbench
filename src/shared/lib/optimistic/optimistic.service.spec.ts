import { type ResourceStatus, signal, type WritableResource } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { OptimisticService } from './optimistic.service';

interface Item {
  id: number;
  name: string;
}

/** Just what the service uses of a resource: a value set from outside makes it `local`, a load makes it `resolved`. */
function listResource(items: Item[]) {
  const status = signal<ResourceStatus>('resolved');
  const value = signal(items);
  const write = (next: Item[]) => {
    value.set(next);
    status.set('local');
  };
  const resource = {
    value: Object.assign(() => value(), {
      set: write,
      update: (fn: (items: Item[]) => Item[]) => write(fn(value())),
    }),
    status,
  };
  const load = (next: Item[]) => {
    value.set(next);
    status.set('resolved');
  };
  return Object.assign(resource as unknown as WritableResource<Item[]>, { load });
}

describe('OptimisticService', () => {
  const service = () => {
    TestBed.configureTestingModule({ providers: [OptimisticService] });
    return TestBed.inject(OptimisticService);
  };
  const rename = (items: Item[]) => items.map((item) => ({ ...item, name: 'B' }));

  it('shows the change at once and lets the server answer settle it', async () => {
    const list = listResource([{ id: -1, name: 'a' }]);
    const server = new Subject<Item>();
    const saved = service().update(list, -1, rename, server, (items, item) =>
      items.map((current) => (current.id === -1 ? item : current)),
    );
    expect(list.value()).toEqual([{ id: -1, name: 'B' }]);

    server.next({ id: 7, name: 'B' });
    expect(await saved).toBe(true);
    expect(list.value()).toEqual([{ id: 7, name: 'B' }]);
  });

  it('marks the item as being saved until the server answers', async () => {
    const optimistic = service();
    const list = listResource([{ id: 1, name: 'a' }]);
    const server = new Subject<Item>();
    const saved = optimistic.patch(list, 1, { name: 'B' }, server);
    expect(optimistic.isPending(1)).toBe(true);
    expect(optimistic.isPending(2)).toBe(false);

    server.next({ id: 1, name: 'B' });
    await saved;
    expect(optimistic.isPending(1)).toBe(false);
  });

  it('puts the list back when the server refuses', async () => {
    const list = listResource([{ id: 1, name: 'a' }]);
    const server = new Subject<Item>();
    const saved = service().update(list, 1, rename, server);

    server.error(new Error('500'));
    expect(await saved).toBe(false);
    expect(list.value()).toEqual([{ id: 1, name: 'a' }]);
  });

  it('leaves a list that loaded anew meanwhile alone (another account)', async () => {
    const list = listResource([{ id: 1, name: 'a' }]);
    const server = new Subject<Item>();
    const saved = service().update(list, 1, rename, server);

    list.load([{ id: 5, name: 'other' }]);
    server.error(new Error('500'));
    expect(await saved).toBe(false);
    expect(list.value()).toEqual([{ id: 5, name: 'other' }]);
  });
});
