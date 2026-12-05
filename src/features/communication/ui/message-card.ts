import { DatePipe } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  type ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { type Message, MESSAGE_STATUS_LABELS, MessageStatus } from '@entities/message';
import { AuthStore, VIEWER_HINT } from '@entities/session';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePaperclip } from '@ng-icons/lucide';
import { Pill } from '@shared/ui';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmPopoverImports } from '@spartan-ng/helm/popover';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';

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
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmPopoverImports,
    HlmSpinnerImports,
    HlmTooltipImports,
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
  protected readonly viewerHint = VIEWER_HINT;
  /** Whether a reply to this message is being sent. */
  protected readonly sending = computed(() => this.store.isPending(this.message().id));
  /** Whether the reply form is open. */
  protected readonly replying = signal(false);
  /** A reply the server refused, for the reopened form. */
  protected readonly unsent = computed(() => this.store.unsent(this.message().id));

  private readonly injector = inject(Injector);
  private readonly replyButton = viewChild<ElementRef<HTMLElement>>('replyButton');

  /** The form goes, so focus goes back to Reply. */
  protected closeReply(): void {
    this.replying.set(false);
    afterNextRender(() => this.replyButton()?.nativeElement.focus(), { injector: this.injector });
  }

  /** The form closes at once and the message shows Responded; a refusal reopens the form with the text. */
  protected async send(body: string): Promise<void> {
    this.closeReply();
    if (!(await this.store.reply(this.message().id, body))) this.replying.set(true);
  }
}
