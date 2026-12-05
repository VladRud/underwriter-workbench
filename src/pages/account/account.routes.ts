import { type Routes } from '@angular/router';
import { ACCOUNT_KEY, accountResolver } from '@entities/account';

import { AccountPage } from './account.page';

/** Lazy, so the resolver and the account blocks stay out of the initial bundle. */
export const ACCOUNT_ROUTES: Routes = [
  { path: '', resolve: { [ACCOUNT_KEY]: accountResolver }, component: AccountPage },
];
