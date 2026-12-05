import { type Routes } from '@angular/router';
import { COMING_SOON_SECTIONS, PATHS } from '@shared/config';

const comingSoon = () => import('@pages/coming-soon').then((m) => m.ComingSoonPage);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: PATHS.dashboard },
  {
    path: PATHS.dashboard,
    title: 'Dashboard',
    loadChildren: () => import('@pages/dashboard').then((m) => m.DASHBOARD_ROUTES),
  },
  { path: PATHS.accounts, pathMatch: 'full', redirectTo: PATHS.dashboard },
  {
    path: `${PATHS.accounts}/:id`,
    title: 'Account',
    loadChildren: () => import('@pages/account').then((m) => m.ACCOUNT_ROUTES),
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
