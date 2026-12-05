import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { AccountApi } from '../api/account.api';
import type { Account, NewAccount } from './account.model';

/**
 * Creates accounts and tells the page's account lists that one was added, so they reload.
 * The dashboard page provides it: the create-account dialog writes, the My accounts table listens.
 */
@Injectable()
export class NewAccountStore {
  private readonly api = inject(AccountApi);
  private readonly last = signal<Account | null>(null);
  /** The account created last on this page; `null` before the first. */
  readonly lastCreated = this.last.asReadonly();

  /** Not optimistic: the server fills in the new account. Rejects on a failed request. */
  async create(body: NewAccount): Promise<Account> {
    const account = await firstValueFrom(this.api.create(body));
    this.last.set(account);
    return account;
  }
}
