/** Top-level route paths, without the leading slash. */
export const PATHS = {
  dashboard: 'dashboard',
  accounts: 'accounts',
  forbidden: 'forbidden',
  notFound: 'not-found',
  comingSoon: 'coming-soon',
} as const;

/** Nav tabs the assignment doesn't cover: each has its own path and shows the coming-soon page. */
export const COMING_SOON_SECTIONS = [
  { path: 'brokers', label: 'Brokers' },
  { path: 'submissions', label: 'Submissions' },
  { path: 'organizations', label: 'Organizations' },
  { path: 'goals-rules', label: 'Goals & Rules' },
  { path: 'admin', label: 'Admin' },
] as const;
