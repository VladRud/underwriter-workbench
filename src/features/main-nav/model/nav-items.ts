import { COMING_SOON_SECTIONS, PATHS } from '@shared/config';

export interface NavItem {
  path: string;
  label: string;
  icon: string;
}

const COMING_SOON_ICONS: Record<(typeof COMING_SOON_SECTIONS)[number]['path'], string> = {
  brokers: 'lucideUsers',
  submissions: 'lucideFileInput',
  organizations: 'lucideBuilding2',
  'goals-rules': 'lucideGoal',
  admin: 'lucideKeyRound',
};

export const NAV_ITEMS: readonly NavItem[] = [
  { path: PATHS.dashboard, label: 'Dashboard', icon: 'lucideHouse' },
  // `/accounts` redirects to the dashboard; the tab is highlighted on `/accounts/:id`.
  { path: PATHS.accounts, label: 'Accounts', icon: 'lucideDatabase' },
  ...COMING_SOON_SECTIONS.map(({ path, label }) => ({
    path,
    label,
    icon: COMING_SOON_ICONS[path],
  })),
];
