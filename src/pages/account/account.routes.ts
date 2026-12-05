import { type Routes } from '@angular/router';
import { ACCOUNT_KEY, accountResolver } from '@entities/account';
import { Role, roleGuard } from '@entities/session';

import { AccountPage } from './account.page';

const policyForm = () => import('@features/policy-form').then((m) => m.PolicyFormDialog);
const underwriterOnly = [roleGuard(Role.Underwriter)];

/**
 * Lazy, so the resolver and the account blocks stay out of the initial bundle.
 * The policy form is a pair of child routes: the dialog opens over the page and shares its stores.
 */
export const ACCOUNT_ROUTES: Routes = [
  {
    path: '',
    resolve: { [ACCOUNT_KEY]: accountResolver },
    component: AccountPage,
    children: [
      {
        path: 'policies/new',
        title: 'Add policy',
        canActivate: underwriterOnly,
        loadComponent: policyForm,
      },
      {
        path: 'policies/:policyId/edit',
        title: 'Edit policy',
        canActivate: underwriterOnly,
        loadComponent: policyForm,
      },
    ],
  },
];
