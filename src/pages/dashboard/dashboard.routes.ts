import { type Routes } from '@angular/router';
import { Role, roleGuard } from '@entities/session';

import { DashboardPage } from './dashboard.page';

/** Lazy. The New account dialog is a child route, so "+ New" and New Submission both link to it. */
export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    component: DashboardPage,
    children: [
      {
        path: 'new-account',
        title: 'New account',
        canActivate: [roleGuard(Role.Underwriter)],
        loadComponent: () => import('@features/create-account').then((m) => m.CreateAccountDialog),
      },
    ],
  },
];
