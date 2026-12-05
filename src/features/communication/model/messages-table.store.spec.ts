import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AccountStore } from '@entities/account';
import { type Message, MessageStatus } from '@entities/message';
import { OptimisticService } from '@shared/lib';

import { MessagesStore } from './messages.store';
import { MessagesTableStore } from './messages-table.store';

const message = (id: number, changes: Partial<Message>): Message => ({
  id,
  accountId: 101,
  subject: 'Subject',
  from: 'Sender',
  sentAt: '2025-04-05T00:00:00.000Z',
  body: '',
  status: MessageStatus.New,
  attachments: [],
  replies: [],
  ...changes,
});

describe('MessagesTableStore', () => {
  const setup = async () => {
    const id = signal(101);
    TestBed.configureTestingModule({
      providers: [
        OptimisticService,
        provideHttpClient(),
        provideHttpClientTesting(),
        MessagesTableStore,
        { provide: AccountStore, useValue: { id } },
        MessagesStore,
      ],
    });
    const store = TestBed.inject(MessagesTableStore);
    TestBed.tick();
    TestBed.inject(HttpTestingController)
      .expectOne((request) => request.url === '/api/accounts/101/messages')
      .flush([
        message(1, { subject: 'Policy renewal', from: 'Michael Roberts' }),
        message(2, {
          subject: 'Quote request',
          from: 'Sarah Chen',
          status: MessageStatus.Responded,
        }),
      ]);
    await TestBed.inject(ApplicationRef).whenStable();
    return { store };
  };

  it('searches subject, sender and body, and filters by status', async () => {
    const { store } = await setup();
    expect(store.filteredMessages().map((m) => m.id)).toEqual([1, 2]);

    store.patch({ text: 'chen' });
    expect(store.filteredMessages().map((m) => m.id)).toEqual([2]);

    store.patch({ text: '' });
    store.toggle('status', MessageStatus.New);
    expect(store.filteredMessages().map((m) => m.id)).toEqual([1]);
    expect(store.filtersOn(['status'])).toBe(true);
  });

  it('groups by status under the badge labels', async () => {
    const { store } = await setup();
    store.patch({ group: store.groupMenu[0].key }); // Status
    expect(store.rowGroups().map((group) => group.label)).toEqual(['NEW', 'Responded']);
  });
});
