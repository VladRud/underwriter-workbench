import { Component, inject } from '@angular/core';
import { BlockState, Section } from '@shared/ui';
import { FilterMenu } from '@shared/ui/filter-menu';
import { GroupMenu } from '@shared/ui/group-menu';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInputImports } from '@spartan-ng/helm/input';

import { MessagesStore } from '../model/messages.store';
import { MessagesTableStore } from '../model/messages-table.store';
import { MessageCard } from './message-card';

/** The account's messages, newest first, in two columns, with search, a status filter, groups and Reply. */
@Component({
  selector: 'app-communication',
  imports: [
    BlockState,
    FilterMenu,
    GroupMenu,
    MessageCard,
    Section,
    HlmCardImports,
    HlmInputImports,
  ],
  providers: [MessagesStore, MessagesTableStore],
  templateUrl: './communication.html',
})
export class Communication {
  protected readonly store = inject(MessagesTableStore);
  /** The messages request, for the block's loading and error states. */
  protected readonly messages = inject(MessagesStore).messages;
}
