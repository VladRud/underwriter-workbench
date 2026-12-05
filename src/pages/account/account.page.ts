import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AccountStore } from '@entities/account';
import { PolicyStore } from '@entities/policy';
import { AccountHeader } from '@features/account-header';
import { AccountStatusSection } from '@features/account-status';
import { Communication } from '@features/communication';
import { DecisionSupport } from '@features/decision-support';
import { NeedsAttention } from '@features/needs-attention';
import { PerformanceMetrics } from '@features/performance-metrics';
import { PoliciesTable } from '@features/policies-table';
import { PolicyCards } from '@features/policy-cards';
import { OptimisticService } from '@shared/lib';

/**
 * `/accounts/:id`. Provides the account's stores to its blocks and to the policy form routes in its outlet.
 * The router reuses the page from one account to the next; the stores follow the account id.
 */
@Component({
  selector: 'app-account-page',
  imports: [
    RouterOutlet,
    AccountHeader,
    NeedsAttention,
    PerformanceMetrics,
    PolicyCards,
    AccountStatusSection,
    DecisionSupport,
    Communication,
    PoliciesTable,
  ],
  providers: [
    AccountStore,
    // The policies' saving state (PolicyStore); the blocks that write messages and recommendations have their own.
    OptimisticService,
    { provide: PolicyStore, useFactory: () => new PolicyStore(inject(AccountStore).id) },
  ],
  templateUrl: './account.page.html',
})
export class AccountPage {
  protected readonly accountId = inject(AccountStore).id;
}
