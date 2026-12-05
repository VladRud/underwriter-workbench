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
   * Theme, from the mockups: `default` is a bordered block; `panel` is a borderless lighter block inside one,
   * with its title close to its content (8px instead of the card spacing);
   * `highlight` is a panel with a blue outline (a new message); `warning` is a block that asks for attention.
   */
  public readonly variant = input<'default' | 'panel' | 'highlight' | 'warning'>('default');

  constructor() {
    classes(
      () =>
        'ring-border bg-card text-card-foreground gap-(--card-spacing) overflow-hidden rounded-[1.5rem] py-(--card-spacing) text-base shadow-xs ring-1 [--card-spacing:--spacing(6)] has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(4)] group/card flex flex-col data-[variant=warning]:ring-warning [&:is([data-variant=panel],[data-variant=highlight])]:bg-muted [&:is([data-variant=panel],[data-variant=highlight])]:rounded-[1.875rem] [&:is([data-variant=panel],[data-variant=highlight])]:shadow-none [&:is([data-variant=panel],[data-variant=highlight])]:gap-2 data-[variant=panel]:ring-0 data-[variant=highlight]:ring-2 data-[variant=highlight]:ring-ring',
    );
  }
}
