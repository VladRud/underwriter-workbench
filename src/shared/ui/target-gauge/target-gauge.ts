import { Component, computed, input } from '@angular/core';

import { Tone, TONE_BG, TONE_TEXT } from '../tone';

/** A band of the scale. The scale runs from the first zone's `from` to the last zone's `to`. */
export interface GaugeZone {
  from: number;
  to: number;
  tone: Tone;
}

/**
 * A bar split into coloured zones. The target label sits above it, the value is written inside it,
 * and a marker under the value carries the status in the value zone's colour.
 * The text is visual only: name the meter with `aria-labelledby` and describe it with `aria-valuetext` from outside.
 */
@Component({
  selector: 'app-target-gauge',
  templateUrl: './target-gauge.html',
  host: {
    role: 'meter',
    '[attr.aria-valuemin]': 'min()',
    '[attr.aria-valuemax]': 'max()',
    '[attr.aria-valuenow]': 'value()',
    class: 'block',
  },
})
export class TargetGauge {
  readonly value = input.required<number>();
  readonly target = input.required<number>();
  readonly zones = input.required<GaugeZone[]>();
  /** Above the target, e.g. "TG:55%". */
  readonly targetLabel = input.required<string>();
  /** Under the value marker, e.g. "−6.8% (good)". */
  readonly status = input.required<string>();
  /** A target range has no single point, so it gets the label without the arrow. */
  readonly targetMarker = input(true);

  protected readonly bg = TONE_BG;
  protected readonly text = TONE_TEXT;
  protected readonly min = computed(() => this.zones()[0]?.from ?? 0);
  protected readonly max = computed(() => this.zones().at(-1)?.to ?? 100);
  protected readonly valueTone = computed(
    () =>
      this.zones().find((zone) => this.value() >= zone.from && this.value() <= zone.to)?.tone ??
      Tone.Info,
  );
  // White text fails WCAG contrast on the green and yellow zones (the mockup uses it anyway); dark fails on red.
  protected readonly valueText = computed(() =>
    this.valueTone() === Tone.Danger ? 'text-white' : 'text-background',
  );

  /** Position on the bar in percent, clamped to the bar. */
  protected at(point: number): number {
    const percent = ((point - this.min()) / (this.max() - this.min() || 1)) * 100;
    return Math.min(100, Math.max(0, percent));
  }
}
