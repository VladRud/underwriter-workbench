import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { type Message, MESSAGE_STATUS_LABELS, MessageStatus } from '@entities/message';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePaperclip } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmPopoverImports } from '@spartan-ng/helm/popover';

/** One message: status, subject, sender and date, body, and its attachments in a popover. */
@Component({
  selector: 'app-message-card',
  imports: [DatePipe, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmPopoverImports],
  providers: [provideIcons({ lucidePaperclip })],
  templateUrl: './message-card.html',
})
export class MessageCard {
  readonly message = input.required<Message>();
  protected readonly isNew = computed(() => this.message().status === MessageStatus.New);
  protected readonly labels = MESSAGE_STATUS_LABELS;
}
