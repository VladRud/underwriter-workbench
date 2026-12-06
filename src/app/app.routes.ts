import { type Routes } from '@angular/router';
import { ACCOUNT_KEY, accountResolver } from '@entities/account';
import { Role, roleGuard } from '@entities/session';
import { COMING_SOON_SECTIONS, PATHS } from '@shared/config';

const comingSoon = () => import('@pages/coming-soon').then((m) => m.ComingSoonPage);
const accountPage = () => import('@pages/account').then((m) => m.AccountPage);
const policyForm = () => import('@features/policy-form').then((m) => m.PolicyFormDialog);
const underwriterOnly = [roleGuard(Role.Underwriter)];

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: PATHS.dashboard },
  {
    path: PATHS.dashboard,
    title: 'Dashboard',
    loadComponent: () => import('@pages/dashboard').then((m) => m.DashboardPage),
    // The New account dialog is a child route, so "+ New" and New Submission both link to it.
    children: [
      {
        path: 'new-account',
        title: 'New account',
        canActivate: underwriterOnly,
        loadComponent: () => import('@features/create-account').then((m) => m.CreateAccountDialog),
      },
    ],
  },
  { path: PATHS.accounts, pathMatch: 'full', redirectTo: PATHS.dashboard },
  {
    path: `${PATHS.accounts}/:id`,
    title: 'Account',
    // The router loads a lazy component only after the resolvers, so a second resolver fetches the page's code
    // alongside the account request; loadComponent then finds it already loaded.
    resolve: { [ACCOUNT_KEY]: accountResolver, pageCode: accountPage },
    loadComponent: accountPage,
    // The policy dialogs (add, edit, delete) are child routes: each opens over the page and shares its stores.
    children: [
      {
        path: 'policies/new',
        title: 'Add policy',
        canActivate: underwriterOnly,
        loadComponent: policyForm,
      },
      {
        path: 'policies/:policyId/delete',
        title: 'Delete policy',
        canActivate: underwriterOnly,
        loadComponent: () => import('@features/policies-table').then((m) => m.DeletePolicyDialog),
      },
      {
        path: 'policies/:policyId/edit',
        title: 'Edit policy',
        canActivate: underwriterOnly,
        loadComponent: policyForm,
      },
    ],
  },
  ...COMING_SOON_SECTIONS.map(({ path, label }) => ({
    path,
    title: label,
    data: { section: label },
    loadComponent: comingSoon,
  })),
  { path: PATHS.comingSoon, title: 'Coming soon', loadComponent: comingSoon },
  {
    path: PATHS.forbidden,
    title: 'Access denied',
    loadComponent: () => import('@pages/forbidden').then((m) => m.ForbiddenPage),
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () => import('@pages/not-found').then((m) => m.NotFoundPage),
  },
];
