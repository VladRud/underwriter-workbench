import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PATHS } from '@shared/config';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';

// shortcut: every action leads to coming-soon; phase 5 points New Submission at the create-account dialog.
const ACTIONS = ['New Submission', 'Quote Builder', 'Risk Models', 'Documents Upload'];

@Component({
  selector: 'app-quick-actions',
  imports: [RouterLink, HlmButtonImports, HlmCardImports],
  templateUrl: './quick-actions.html',
})
export class QuickActions {
  protected readonly actions = ACTIONS;
  protected readonly comingSoon = ['/', PATHS.comingSoon];
}
