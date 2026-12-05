import { booleanAttribute, Component, computed, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import {
  lucideBuilding2,
  lucideFileText,
  lucideHardHat,
  lucideShieldCheck,
  lucideShip,
  lucideUmbrella,
} from '@ng-icons/lucide';
import { ColorIcon, Swatch } from '@shared/ui';

/** Icon and palette colour per line of business; other lines get a plain document. */
const ICONS: Record<string, { name: string; swatch: Swatch }> = {
  'Marine Cargo': { name: 'lucideShip', swatch: Swatch.Blue },
  'General Liability': { name: 'lucideShieldCheck', swatch: Swatch.Green },
  'Workers Comp': { name: 'lucideHardHat', swatch: Swatch.Violet },
  Property: { name: 'lucideBuilding2', swatch: Swatch.Yellow },
  Umbrella: { name: 'lucideUmbrella', swatch: Swatch.Red },
};
const OTHER = { name: 'lucideFileText', swatch: Swatch.Neutral };

/** A decorative icon for a line of business; the line's name is always written next to it. */
@Component({
  selector: 'app-lob-icon',
  imports: [ColorIcon],
  providers: [
    provideIcons({
      lucideBuilding2,
      lucideFileText,
      lucideHardHat,
      lucideShieldCheck,
      lucideShip,
      lucideUmbrella,
    }),
  ],
  templateUrl: './lob-icon.html',
})
export class LobIcon {
  readonly lob = input.required<string>();
  /** A white glyph in a coloured circle (the policies table) instead of a coloured glyph (the cards). */
  readonly filled = input(false, { transform: booleanAttribute });
  protected readonly icon = computed(() => ICONS[this.lob()] ?? OTHER);
}
