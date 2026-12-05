import { Component, inject } from '@angular/core';
import { BlockState, Section } from '@shared/ui';
import { FilterMenu } from '@shared/ui/filter-menu';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInputImports } from '@spartan-ng/helm/input';

import { MessagesTableStore } from '../model/messages-table.store';
import { MessageCard } from './message-card';

/** The account's messages, newest first, in two columns, with search and a status filter. Reply comes in phase 5. */
@Component({
  selector: 'app-communication',
  imports: [BlockState, FilterMenu, MessageCard, Section, HlmCardImports, HlmInputImports],
  providers: [MessagesTableStore],
  templateUrl: './communication.html',
})
export class Communication {
  protected readonly store = inject(MessagesTableStore);
}
