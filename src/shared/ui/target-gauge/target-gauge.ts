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

  protected readonly text = TONE_TEXT;
  /** The mockup's rounded 17 × 11 triangles: the target marker points down, the value marker up. */
  protected readonly markerDown =
    'M.7 4.1 6.83 10.3a2.4 2.4 0 0 0 3.34 0L16.3 4.1C17.8 2.59 16.73 0 14.62 0H2.36C.25 0-.79 2.59.7 4.1Z';
  protected readonly markerUp =
    'M16.3 6.9 10.17.7a2.4 2.4 0 0 0-3.34 0L.7 6.9C-.8 8.41.27 11 2.38 11h12.26c2.11 0 3.15-2.59 1.66-4.1Z';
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

  /** A zone's fill; the gauge's red is brighter than the red of badges, as on the mockup. */
  protected zoneBg(tone: Tone): string {
    return tone === Tone.Danger ? 'bg-gauge-danger' : TONE_BG[tone];
  }

  /** Position on the bar in percent, clamped to the bar. */
  protected at(point: number): number {
    const percent = ((point - this.min()) / (this.max() - this.min() || 1)) * 100;
    return Math.min(100, Math.max(0, percent));
  }
}
