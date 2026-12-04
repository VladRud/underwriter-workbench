import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { MarketIntelligence } from '@features/market-intelligence';
import { PortfolioGoals } from '@features/portfolio-goals';
import { QuickActions } from '@features/quick-actions';
import { toWorkQueueTab, WorkQueue, WorkQueueTab } from '@features/work-queue';

@Component({
  selector: 'app-dashboard-page',
  imports: [WorkQueue, PortfolioGoals, QuickActions, MarketIntelligence],
  templateUrl: './dashboard.page.html',
})
export class DashboardPage {
  private readonly router = inject(Router);

  /** `?wq=`, bound by `withComponentInputBinding()`. */
  readonly wq = input<string>();
  protected readonly workQueueTab = computed(() => toWorkQueueTab(this.wq()));

  /** The default tab is not written to the URL. */
  protected selectWorkQueueTab(tab: WorkQueueTab): void {
    void this.router.navigate([], {
      queryParams: { wq: tab === WorkQueueTab.Assigned ? null : tab },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
