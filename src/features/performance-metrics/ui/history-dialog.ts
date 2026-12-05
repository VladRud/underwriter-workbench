import { Component, input } from '@angular/core';
import { type ChartPoint, LineChart, MoreLink } from '@shared/ui';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';

/** A "View …" link and the dialog it opens: one measure of the account's history, month by month. */
@Component({
  selector: 'app-history-dialog',
  imports: [LineChart, MoreLink, HlmDialogImports],
  templateUrl: './history-dialog.html',
})
export class HistoryDialog {
  /** The link text ("View history"). */
  readonly trigger = input.required<string>();
  readonly heading = input.required<string>();
  /** The account's name, for the dialog's description. */
  readonly account = input.required<string>();
  readonly chart = input.required<{ points: ChartPoint[]; label: string }>();
}
