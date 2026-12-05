import { Directive, input } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';
import { HlmCardConfig, injectHlmCardConfig } from './hlm-card.token';

@Directive({
  selector: '[hlmCard],hlm-card',
  exportAs: 'hlmCard',
  host: {
    'data-slot': 'card',
    '[attr.data-size]': 'size()',
    '[attr.data-variant]': 'variant()',
  },
})
export class HlmCard {
  private readonly _defaultConfig = injectHlmCardConfig();
  public readonly size = input<HlmCardConfig['size']>(this._defaultConfig.size);
  /**
   * Theme, from the mockups: `default` is a bordered block (16px from its title to its content); `panel` is a
   * borderless lighter block inside one, with its title closer (8px); `inset` is the same lighter block, less rounded
   * (a side menu);
   * `highlight` is a panel with a blue outline (a new message); `warning` is a block that asks for attention;
   * `metric` is a default block with the KPI cards' spacing (more room above the title, less below the link).
   */
  public readonly variant = input<
    'default' | 'panel' | 'metric' | 'inset' | 'highlight' | 'warning'
  >('default');

  constructor() {
    // Theme: long words wrap inside a card instead of being cut off by its overflow-hidden.
    classes(
      () =>
        'ring-border bg-card text-card-foreground wrap-anywhere gap-4 overflow-hidden rounded-[1.5rem] py-(--card-spacing) text-base shadow-xs ring-1 [--card-spacing:--spacing(6)] has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(4)] group/card flex flex-col data-[variant=warning]:ring-warning [&:is([data-variant=panel],[data-variant=highlight])]:bg-muted [&:is([data-variant=panel],[data-variant=highlight])]:rounded-[1.875rem] [&:is([data-variant=panel],[data-variant=highlight])]:shadow-none [&:is([data-variant=panel],[data-variant=highlight])]:gap-2 data-[variant=panel]:ring-0 data-[variant=inset]:bg-muted data-[variant=inset]:rounded-xl data-[variant=inset]:shadow-none data-[variant=inset]:ring-0 data-[variant=inset]:gap-2 data-[variant=highlight]:ring-2 data-[variant=highlight]:ring-ring data-[variant=metric]:pt-8.5 data-[variant=metric]:pb-3.5',
    );
  }
}
