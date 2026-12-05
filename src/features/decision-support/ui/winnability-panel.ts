import { Component, computed, inject } from '@angular/core';
import { AccountStore, WinnabilityBadge } from '@entities/account';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleArrowDown, lucideCircleArrowUp } from '@ng-icons/lucide';
import { BarList, LineChart, Metric, RankedBarList, Tone, TONE_TEXT } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';

import { factorBars, positionBars, trendLabel, trendPoints } from '../lib/winnability-view';
import { Recommendations } from './recommendations';

/** The account's winnability: score, trend, position against the market, the factors and the recommendations. */
@Component({
  selector: 'app-winnability-panel',
  imports: [
    NgIcon,
    WinnabilityBadge,
    BarList,
    LineChart,
    Metric,
    RankedBarList,
    Recommendations,
    HlmCardImports,
  ],
  providers: [provideIcons({ lucideCircleArrowDown, lucideCircleArrowUp })],
  templateUrl: './winnability-panel.html',
  host: { class: 'flex flex-col gap-4' },
})
export class WinnabilityPanel {
  protected readonly account = inject(AccountStore).account;
  private readonly insights = computed(() => this.account().winnabilityInsights);

  protected readonly trend = computed(() => trendPoints(this.insights().trend));
  protected readonly trendLabel = computed(() => trendLabel(this.trend()));
  protected readonly position = computed(() =>
    positionBars(this.account().winnability, this.insights()),
  );
  protected readonly factorGroups = computed(() => {
    const { raising, lowering } = factorBars(this.insights().factors);
    return [
      {
        title: 'Increasing Winnability',
        icon: 'lucideCircleArrowUp',
        tone: Tone.Success,
        bars: raising,
      },
      {
        title: 'Decreasing Winnability',
        icon: 'lucideCircleArrowDown',
        tone: Tone.Warning,
        bars: lowering,
      },
    ];
  });
  protected readonly text = TONE_TEXT;
}
