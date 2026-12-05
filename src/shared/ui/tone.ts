import type { BadgeVariants } from '@spartan-ng/helm/badge';

/**
 * Semantic colour of a status mark. Features map their own statuses onto it. Each tone is one hue; only danger
 * has two shades: `destructive` for fills (white text on it) and the lighter `danger` for red text on the dark theme.
 */
export enum Tone {
  Info = 'info',
  /** The brand navy: a quiet status (an account under review, an info news item), as on the mockups. */
  Brand = 'brand',
  Success = 'success',
  Warning = 'warning',
  Danger = 'danger',
}

/** Background class per tone, from the theme tokens. */
export const TONE_BG: Record<Tone, string> = {
  [Tone.Info]: 'bg-chart-1',
  [Tone.Brand]: 'bg-brand',
  [Tone.Success]: 'bg-success',
  [Tone.Warning]: 'bg-warning',
  [Tone.Danger]: 'bg-destructive',
};

/** Text class per tone, from the theme tokens. */
export const TONE_TEXT: Record<Tone, string> = {
  [Tone.Info]: 'text-info',
  // Navy text fails contrast on the dark theme: brand text is the lighter info blue.
  [Tone.Brand]: 'text-info',
  [Tone.Success]: 'text-success',
  [Tone.Warning]: 'text-warning',
  // The destructive red is for fills; this one keeps 4.5:1 as text.
  [Tone.Danger]: 'text-danger',
};

/** A bar fill that fades in from the left to the tone's colour, as on the mockups. */
export const TONE_GRADIENT: Record<Tone, string> = {
  [Tone.Info]: 'bg-linear-to-r from-transparent to-info',
  [Tone.Brand]: 'bg-linear-to-r from-transparent to-brand',
  [Tone.Success]: 'bg-linear-to-r from-transparent to-success',
  [Tone.Warning]: 'bg-linear-to-r from-transparent to-warning',
  [Tone.Danger]: 'bg-linear-to-r from-transparent to-destructive',
};

/** Solid helm badge variant per tone. */
export const TONE_BADGE = {
  [Tone.Info]: 'default',
  [Tone.Brand]: 'default',
  [Tone.Success]: 'success',
  [Tone.Warning]: 'warning',
  [Tone.Danger]: 'danger',
} as const satisfies Record<Tone, BadgeVariants['variant']>;
