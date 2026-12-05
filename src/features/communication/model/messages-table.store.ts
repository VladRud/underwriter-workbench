import { computed, inject, Injectable } from '@angular/core';
import { AccountStore } from '@entities/account';
import { MESSAGE_STATUS_LABELS, MessageApi, MessageStatus } from '@entities/message';
import { type FilterGroup, type ListKey, matchesText, TableState } from '@shared/lib';

interface MessageFilters {
  text: string;
  status: MessageStatus[];
}

/** The account's messages, searched and filtered in memory. */
@Injectable()
export class MessagesTableStore extends TableState<MessageFilters, never> {
  readonly messages = inject(MessageApi).list(inject(AccountStore).id);

  /** The messages that match the search (subject, sender, body) and the status filter. */
  readonly filteredMessages = computed(() => {
    const { text, status } = this.state();
    const all = this.messages.hasValue() ? this.messages.value() : [];
    return all.filter(
      (message) =>
        (status.length === 0 || status.includes(message.status)) &&
        matchesText(text, message.subject, message.from, message.body),
    );
  });

  readonly filterMenu = computed((): FilterGroup<ListKey<MessageFilters>>[] => [
    {
      key: 'status',
      label: 'Status',
      options: Object.values(MessageStatus),
      labels: MESSAGE_STATUS_LABELS,
    },
  ]);

  constructor() {
    super({ text: '', status: [] }, 'messages');
  }

  protected rowCount(): number {
    return this.filteredMessages().length;
  }
}
