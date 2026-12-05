import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NewAccountStore } from '@entities/account';
import { AccountsTable } from '@features/accounts-table';
import { MarketIntelligence } from '@features/market-intelligence';
import { PortfolioGoals } from '@features/portfolio-goals';
import { QuickActions } from '@features/quick-actions';
import { WorkQueue } from '@features/work-queue';

/** `/dashboard`. Provides `NewAccountStore` to the New account dialog (in its outlet) and to My accounts. */
@Component({
  selector: 'app-dashboard-page',
  imports: [
    RouterOutlet,
    WorkQueue,
    PortfolioGoals,
    QuickActions,
    MarketIntelligence,
    AccountsTable,
  ],
  providers: [NewAccountStore],
  templateUrl: './dashboard.page.html',
})
export class DashboardPage {}
