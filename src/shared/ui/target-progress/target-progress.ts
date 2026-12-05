import { Component, computed, input } from '@angular/core';
import { HlmProgressImports } from '@spartan-ng/helm/progress';

/**
 * Progress towards a target: the value is written inside the fill, the target sits right of the bar,
 * and the percent sits under the end of the fill. The labels are visual; the progressbar is named by `labelledBy`.
 */
@Component({
  selector: 'app-target-progress',
  imports: [HlmProgressImports],
  templateUrl: './target-progress.html',
  host: { class: 'flex items-start gap-1' },
})
export class TargetProgress {
  readonly value = input.required<number>();
  readonly target = input.required<number>();
  /** Inside the fill, e.g. "$8.1M". */
  readonly valueLabel = input.required<string>();
  /** Right of the bar, e.g. "$12M". */
  readonly targetLabel = input.required<string>();
  /** Id of the element that names the progressbar. */
  readonly labelledBy = input.required<string>();

  protected readonly percent = computed(() =>
    this.target() > 0 ? Math.round((this.value() / this.target()) * 100) : 0,
  );

  /** What a screen reader hears: "$8.1M of $12M, 68%". Reads signals, so the brain label stays reactive. */
  protected readonly valueText = () =>
    `${this.valueLabel()} of ${this.targetLabel()}, ${this.percent()}%`;
}
