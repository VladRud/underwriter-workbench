/** Semantic colour of a status mark. Features map their own statuses onto it. */
export enum Tone {
  Info = 'info',
  Success = 'success',
  Warning = 'warning',
  Danger = 'danger',
}

/** Background class per tone, from the theme tokens. */
export const TONE_BG: Record<Tone, string> = {
  [Tone.Info]: 'bg-primary',
  [Tone.Success]: 'bg-success',
  [Tone.Warning]: 'bg-warning',
  [Tone.Danger]: 'bg-destructive',
};

/** Text class per tone, from the theme tokens. */
export const TONE_TEXT: Record<Tone, string> = {
  [Tone.Info]: 'text-primary',
  [Tone.Success]: 'text-success',
  [Tone.Warning]: 'text-warning',
  [Tone.Danger]: 'text-destructive',
};
