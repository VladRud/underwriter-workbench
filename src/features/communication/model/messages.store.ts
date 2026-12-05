import { computed, inject, Injectable, signal } from '@angular/core';
import { AccountStore } from '@entities/account';
import { MessageApi, MessageStatus } from '@entities/message';
import { OptimisticService } from '@shared/lib';

/** The account's messages and the replies to them. The Communication block provides it. */
@Injectable()
export class MessagesStore {
  private readonly api = inject(MessageApi);
  /** The request, for the block's loading and error states. */
  readonly messages = this.api.list(inject(AccountStore).id);
  /** The loaded messages, newest first; empty while loading or after an error. */
  readonly items = computed(() => (this.messages.hasValue() ? this.messages.value() : []));
  private readonly writes = new OptimisticService(this.messages);
  /** Replies the server refused, by message, so a reopened form still has the text. */
  private readonly unsentReplies = signal<ReadonlyMap<number, string>>(new Map());

  /** The text of a refused reply to the message; empty when there is none. */
  unsent(id: number): string {
    return this.unsentReplies().get(id) ?? '';
  }

  /** Whether a reply to the message is being sent. */
  isPending(id: number): boolean {
    return this.writes.isPending(id);
  }

  /** Adds the reply and marks the message responded, at once; takes both back, keeping the text, if the server refuses. */
  async reply(id: number, body: string): Promise<boolean> {
    const message = this.items().find((item) => item.id === id);
    if (!message) return false;
    const changes = {
      replies: [...message.replies, { body, sentAt: new Date().toISOString() }],
      status: MessageStatus.Responded,
    };
    const saved = await this.writes.patch(id, changes, this.api.update(id, changes));
    this.unsentReplies.update((replies) => {
      const next = new Map(replies);
      if (saved) next.delete(id);
      else next.set(id, body);
      return next;
    });
    return saved;
  }
}
