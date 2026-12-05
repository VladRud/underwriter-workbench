import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AccountStore } from '@entities/account';
import { type Message, MessageStatus } from '@entities/message';

import { MessagesStore } from './messages.store';

const message: Message = {
  id: 1,
  accountId: 101,
  subject: 'Renewal',
  from: 'Ann Lee',
  sentAt: '2025-04-05T00:00:00.000Z',
  body: '',
  status: MessageStatus.New,
  attachments: [],
  replies: [],
};

describe('MessagesStore', () => {
  const setup = async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        MessagesStore,
        { provide: AccountStore, useValue: { id: signal(101) } },
      ],
    });
    const store = TestBed.inject(MessagesStore);
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick();
    http.expectOne((request) => request.url === '/api/accounts/101/messages').flush([message]);
    await TestBed.inject(ApplicationRef).whenStable();
    return { store, http };
  };

  it('shows a reply at once and takes it back when the server refuses', async () => {
    const { store, http } = await setup();
    const replied = store.reply(1, 'Thanks');
    expect(store.items()[0]).toMatchObject({
      status: MessageStatus.Responded,
      replies: [{ body: 'Thanks' }],
    });
    expect(store.isPending(1)).toBe(true);

    const request = http.expectOne({ method: 'PATCH', url: '/api/messages/1' });
    expect(request.request.body).toMatchObject({ status: MessageStatus.Responded });
    request.flush(null, { status: 500, statusText: 'Server error' });

    expect(await replied).toBe(false);
    expect(store.items()[0]).toMatchObject({ status: MessageStatus.New, replies: [] });
    expect(store.unsent(1)).toBe('Thanks');
  });
});
