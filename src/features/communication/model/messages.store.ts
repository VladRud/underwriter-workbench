import { computed, inject, Injectable } from '@angular/core';
import { AccountStore } from '@entities/account';
import { MessageApi, MessageStatus } from '@entities/message';
import { OptimisticService } from '@shared/lib';

/** The account's messages and the replies to them. The Communication block provides it. */
@Injectable()
export class MessagesStore {
  private readonly api = inject(MessageApi);
  private readonly optimistic = inject(OptimisticService);
  /** The request, for the block's loading and error states. */
  readonly messages = this.api.list(inject(AccountStore).id);
  /** The loaded messages, newest first; empty while loading or after an error. */
  readonly items = computed(() => (this.messages.hasValue() ? this.messages.value() : []));

  /** Whether a reply to the message is being sent. */
  isPending(id: number): boolean {
    return this.optimistic.isPending(id);
  }

  /** Adds the reply and marks the message responded, at once; takes both back if the server refuses. */
  reply(id: number, body: string): Promise<boolean> {
    const message = this.items().find((item) => item.id === id);
    if (!message) return Promise.resolve(false);
    const changes = {
      replies: [...message.replies, { body, sentAt: new Date().toISOString() }],
      status: MessageStatus.Responded,
    };
    return this.optimistic.patch(this.messages, id, changes, this.api.update(id, changes));
  }
}
