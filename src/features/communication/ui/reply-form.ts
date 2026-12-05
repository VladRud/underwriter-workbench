import { afterNextRender, Component, input, linkedSignal, output } from '@angular/core';
import { form, FormField, FormRoot, maxLength, validate } from '@angular/forms/signals';
import { Pill } from '@shared/ui';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';

const REPLY_MAX_LENGTH = 2000;

/**
 * The inline reply under a message: required, up to 2000 characters with a counter.
 * Ctrl+Enter (or Cmd+Enter) sends, Esc closes. Sending hands the text up; the message store sends it optimistically.
 */
@Component({
  selector: 'app-reply-form',
  imports: [FormField, FormRoot, Pill, HlmFieldImports, HlmTextareaImports],
  templateUrl: './reply-form.html',
  // The card lines its content up at the start; the form takes the card's width, or a long word would widen it.
  host: { class: 'w-full min-w-0' },
})
export class ReplyForm {
  /** Makes the control's id unique on the page. */
  readonly messageId = input.required<number>();
  readonly send = output<string>();
  readonly closed = output();

  protected readonly maxLength = REPLY_MAX_LENGTH;
  /** Text to start from (a reply the server refused). */
  readonly draft = input('');
  private readonly value = linkedSignal(() => ({ body: this.draft() }));
  protected readonly form = form(
    this.value,
    (path) => {
      // Spaces alone are no reply: the text is sent trimmed.
      validate(path.body, ({ value }) =>
        value().trim() ? null : { kind: 'required', message: 'Write a reply first.' },
      );
      maxLength(path.body, REPLY_MAX_LENGTH, {
        message: `Keep the reply to at most ${REPLY_MAX_LENGTH} characters.`,
      });
    },
    {
      submission: {
        action: async () => {
          this.send.emit(this.value().body.trim());
          return undefined;
        },
      },
    },
  );

  constructor() {
    afterNextRender(() => this.form.body().focusBoundControl());
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closed.emit();
    } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      (event.currentTarget as HTMLFormElement).requestSubmit();
    }
  }
}
