import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountStore, winnability, WinnabilityDots } from '@entities/account';
import { PolicyStore } from '@entities/policy';
import { CompactCurrencyPipe } from '@shared/lib';
import { BarList, BlockState, Metric, MoreLink, Section } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';

import { exposureBars } from '../lib/exposure-bars';
import { historyLabel, historyPoints } from '../lib/history-view';
import { HistoryDialog } from './history-dialog';

const compactCurrency = new CompactCurrencyPipe();

/**
 * Winnability, loss ratio and premium growth from the account; the exposure split from its policies.
 * View history and View trend open the account's monthly loss ratio and premium in a dialog.
 */
@Component({
  selector: 'app-performance-metrics',
  imports: [
    RouterLink,
    WinnabilityDots,
    CompactCurrencyPipe,
    BarList,
    BlockState,
    HistoryDialog,
    Metric,
    MoreLink,
    Section,
    HlmCardImports,
  ],
  templateUrl: './performance-metrics.html',
})
export class PerformanceMetrics {
  protected readonly account = inject(AccountStore).account;
  protected readonly policyStore = inject(PolicyStore);
  protected readonly level = computed(() => winnability(this.account().winnability).level);
  protected readonly exposure = computed(() => exposureBars(this.policyStore.items()));

  protected readonly lossRatioHistory = computed(() => {
    const points = historyPoints(this.account().history, 'lossRatio');
    return { points, label: historyLabel('Loss ratio', points, (value) => `${value}%`) };
  });
  protected readonly premiumHistory = computed(() => {
    const points = historyPoints(this.account().history, 'premium');
    return {
      points,
      label: historyLabel('Premium', points, (value) => compactCurrency.transform(value)),
    };
  });
}
