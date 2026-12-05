import { computed, inject, Injectable } from '@angular/core';
import { MESSAGE_STATUS_LABELS, MessageStatus } from '@entities/message';
import {
  type FilterSection,
  type GroupOption,
  groupRows,
  type ListKey,
  matchesText,
  TableState,
} from '@shared/lib';

import { MessagesStore } from './messages.store';

interface MessageFilters {
  text: string;
  status: MessageStatus[];
}

/** Values are the message fields the list can be grouped by. */
enum MessageGroupField {
  Status = 'status',
  Sender = 'from',
}

/** The account's messages (from `MessagesStore`), searched, filtered and grouped in memory. */
@Injectable()
export class MessagesTableStore extends TableState<MessageFilters, never, MessageGroupField> {
  private readonly messageStore = inject(MessagesStore);
  /** The request, for the block's loading and error states. */
  readonly messages = this.messageStore.messages;

  /** The messages that match the search (subject, sender, body) and the status filter. */
  readonly filteredMessages = computed(() => {
    const { text, status } = this.state();
    return this.messageStore
      .items()
      .filter(
        (message) =>
          (status.length === 0 || status.includes(message.status)) &&
          matchesText(text, message.subject, message.from, message.body),
      );
  });

  readonly filterMenu = computed((): FilterSection<ListKey<MessageFilters>>[] => [
    {
      key: 'status',
      label: 'Status',
      options: Object.values(MessageStatus),
      labels: MESSAGE_STATUS_LABELS,
    },
  ]);

  /** The Group menu's options; a status heading reads as its badge does. */
  readonly groupMenu: GroupOption<MessageGroupField>[] = [
    { key: MessageGroupField.Status, label: 'Status', labels: MESSAGE_STATUS_LABELS },
    { key: MessageGroupField.Sender, label: 'Sender' },
  ];
  /** The messages shown, in groups when grouped (groups in the order their first messages come). */
  readonly rowGroups = computed(() =>
    groupRows(this.filteredMessages(), this.state().group, this.groupMenu),
  );

  constructor() {
    super({ text: '', status: [] }, 'messages');
  }

  protected rowCount(): number {
    return this.filteredMessages().length;
  }
}
