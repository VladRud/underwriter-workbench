import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PATHS } from '@shared/config';
import { Pill } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';

/** Actions that aren't built yet; they lead to coming-soon. */
const COMING_SOON_ACTIONS = ['Quote Builder', 'Risk Models', 'Documents Upload'];

/** New Submission opens the New account dialog (a child route of the dashboard). */
@Component({
  selector: 'app-quick-actions',
  imports: [Pill, RouterLink, HlmCardImports],
  templateUrl: './quick-actions.html',
})
export class QuickActions {
  protected readonly actions = COMING_SOON_ACTIONS;
  protected readonly comingSoon = ['/', PATHS.comingSoon];
}
