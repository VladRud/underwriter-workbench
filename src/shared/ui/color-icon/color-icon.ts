import { booleanAttribute, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

import { Swatch, SWATCH_FILL, SWATCH_TEXT } from '../swatch';

/**
 * A decorative icon in a palette colour: a coloured glyph, or (`filled`) a glyph in a coloured circle.
 * The caller registers the icon with `provideIcons`.
 */
@Component({
  selector: 'app-color-icon',
  imports: [NgIcon],
  templateUrl: './color-icon.html',
  host: { class: 'inline-flex', 'aria-hidden': 'true' },
})
export class ColorIcon {
  readonly icon = input.required<string>();
  readonly swatch = input.required<Swatch>();
  readonly filled = input(false, { transform: booleanAttribute });
  protected readonly text = SWATCH_TEXT;
  protected readonly fill = SWATCH_FILL;
}
