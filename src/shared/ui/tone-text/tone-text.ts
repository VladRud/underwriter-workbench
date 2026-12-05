import { computed, Directive, input } from '@angular/core';

import { type Tone, TONE_TEXT } from '../tone';

/** Colours its element's text by a tone (`TONE_TEXT`), or leaves it as it is for `null`. */
@Directive({
  selector: '[appToneText]',
  host: { '[class]': 'toneClass()' },
})
export class ToneText {
  readonly appToneText = input.required<Tone | null>();
  protected readonly toneClass = computed(() => {
    const tone = this.appToneText();
    return tone ? TONE_TEXT[tone] : '';
  });
}
