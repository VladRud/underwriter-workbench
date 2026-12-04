import { Component, inject } from '@angular/core';
import { GoalApi, GoalKind } from '@entities/goal';
import { CompactCurrencyPipe } from '@shared/lib';
import { BlockState, TargetGauge, TargetProgress } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';

import { gaugeCaption, gaugeStatus, gaugeZones, targetLabel } from '../lib/goal-view';

/** Gauges for ratio goals, progress bars for money goals. */
@Component({
  selector: 'app-portfolio-goals',
  imports: [CompactCurrencyPipe, BlockState, TargetGauge, TargetProgress, HlmCardImports],
  templateUrl: './portfolio-goals.html',
})
export class PortfolioGoals {
  protected readonly goals = inject(GoalApi).list();
  protected readonly kind = GoalKind;
  protected readonly view = { gaugeZones, gaugeCaption, gaugeStatus, targetLabel };
}
