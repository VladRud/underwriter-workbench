import { Component, inject } from '@angular/core';
import { OptimisticService } from '@shared/lib';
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
  // Its own OptimisticService: the replies' saving state, apart from other blocks' writes.
  providers: [OptimisticService, MessagesStore, MessagesTableStore],
  templateUrl: './communication.html',
})
export class Communication {
  protected readonly store = inject(MessagesTableStore);
}
