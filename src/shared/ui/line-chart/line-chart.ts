import { Component, computed, input } from '@angular/core';

export interface ChartPoint {
  label: string;
  value: number;
}

/** Drawing height in viewBox units; the line keeps a small margin at the top and bottom. */
const HEIGHT = 40;
const MARGIN = 2;

/**
 * A small line chart scaled to its own min and max, with the point labels under it.
 * The picture is one image to screen readers, described by `label`.
 */
@Component({
  selector: 'app-line-chart',
  templateUrl: './line-chart.html',
  host: { class: 'flex flex-col gap-2', role: 'img', '[attr.aria-label]': 'label()' },
})
export class LineChart {
  readonly points = input.required<readonly ChartPoint[]>();
  readonly label = input.required<string>();
  /** `sm` fits a card (the winnability trend); `lg` fills a dialog. */
  readonly size = input<'sm' | 'lg'>('sm');

  protected readonly height = HEIGHT;
  /** The polyline in a 100 × 40 box. */
  protected readonly line = computed(() => {
    const values = this.points().map((point) => point.value);
    const min = Math.min(...values);
    const span = Math.max(...values) - min || 1;
    const step = values.length > 1 ? 100 / (values.length - 1) : 0;
    return values
      .map((value, i) => {
        const y = HEIGHT - MARGIN - ((value - min) / span) * (HEIGHT - 2 * MARGIN);
        return `${i * step},${y}`;
      })
      .join(' ');
  });
}
