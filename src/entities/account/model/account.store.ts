import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';

import { ACCOUNT_KEY } from '../lib/account.resolver';
import type { Account } from './account.model';

/**
 * The account of the `/accounts/:id` page, as `accountResolver` loaded it. The page provides it.
 * The router reuses the page from one account to the next, so everything here follows the route data.
 */
@Injectable()
export class AccountStore {
  private readonly data = toSignal(inject(ActivatedRoute).data, { requireSync: true });
  readonly account = computed(() => this.data()[ACCOUNT_KEY] as Account);
  readonly id = computed(() => this.account().id);
}
