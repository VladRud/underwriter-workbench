import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { type Message, MESSAGE_STATUS_LABELS, MessageStatus } from '@entities/message';
import { AuthStore, ViewerLock } from '@entities/session';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePaperclip } from '@ng-icons/lucide';
import { Pill } from '@shared/ui';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmPopoverImports } from '@spartan-ng/helm/popover';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

import { MessagesStore } from '../model/messages.store';
import { ReplyForm } from './reply-form';

/** One message: status, subject, sender and date, body, its attachments in a popover, and Reply. */
@Component({
  selector: 'app-message-card',
  imports: [
    DatePipe,
    NgIcon,
    Pill,
    ReplyForm,
    ViewerLock,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmPopoverImports,
    HlmSpinnerImports,
  ],
  providers: [provideIcons({ lucidePaperclip })],
  templateUrl: './message-card.html',
})
export class MessageCard {
  readonly message = input.required<Message>();
  protected readonly isNew = computed(() => this.message().status === MessageStatus.New);
  protected readonly labels = MESSAGE_STATUS_LABELS;

  private readonly store = inject(MessagesStore);
  protected readonly canEdit = inject(AuthStore).canEdit;
  /** Whether a reply to this message is being sent. */
  protected readonly sending = computed(() => this.store.isPending(this.message().id));
  /** Whether the reply form is open. */
  protected readonly replying = signal(false);

  /** The form closes at once; the message shows Responded and goes back if the server refuses. */
  protected send(body: string): void {
    this.replying.set(false);
    void this.store.reply(this.message().id, body);
  }
}
