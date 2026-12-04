import { Component } from '@angular/core';
import { MarketIntelligence } from '@features/market-intelligence';
import { PortfolioGoals } from '@features/portfolio-goals';
import { QuickActions } from '@features/quick-actions';
import { WorkQueue } from '@features/work-queue';

@Component({
  selector: 'app-dashboard-page',
  imports: [WorkQueue, PortfolioGoals, QuickActions, MarketIntelligence],
  templateUrl: './dashboard.page.html',
})
export class DashboardPage {}
