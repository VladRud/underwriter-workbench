import { booleanAttribute, Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBuilding2,
  lucideFileText,
  lucideHardHat,
  lucideShieldCheck,
  lucideShip,
  lucideUmbrella,
} from '@ng-icons/lucide';

/** Icon and theme chart colour (as text and as a fill) per line of business; other lines get a plain document. */
const ICONS: Record<string, { name: string; color: string; fill: string }> = {
  'Marine Cargo': { name: 'lucideShip', color: 'text-chart-1', fill: 'bg-chart-1' },
  'General Liability': { name: 'lucideShieldCheck', color: 'text-chart-2', fill: 'bg-chart-2' },
  'Workers Comp': { name: 'lucideHardHat', color: 'text-chart-5', fill: 'bg-chart-5' },
  Property: { name: 'lucideBuilding2', color: 'text-chart-3', fill: 'bg-chart-3' },
  Umbrella: { name: 'lucideUmbrella', color: 'text-chart-4', fill: 'bg-chart-4' },
};
const OTHER = {
  name: 'lucideFileText',
  color: 'text-muted-foreground',
  fill: 'bg-muted-foreground',
};

/** A decorative icon for a line of business; the line's name is always written next to it. */
@Component({
  selector: 'app-lob-icon',
  imports: [NgIcon],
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
  host: { class: 'inline-flex' },
})
export class LobIcon {
  readonly lob = input.required<string>();
  /** A white glyph in a coloured circle (the policies table) instead of a coloured glyph (the cards). */
  readonly filled = input(false, { transform: booleanAttribute });
  protected readonly icon = computed(() => ICONS[this.lob()] ?? OTHER);
}
