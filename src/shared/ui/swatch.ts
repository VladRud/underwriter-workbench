/** The chart palette (theme tokens chart-1…5) for things with a colour of their own, e.g. a line of business. */
export enum Swatch {
  Blue = 'blue',
  Green = 'green',
  Yellow = 'yellow',
  Red = 'red',
  Violet = 'violet',
  Neutral = 'neutral',
}

/** The colour as text (a coloured glyph). */
export const SWATCH_TEXT: Record<Swatch, string> = {
  [Swatch.Blue]: 'text-chart-1',
  [Swatch.Green]: 'text-chart-2',
  [Swatch.Yellow]: 'text-chart-3',
  [Swatch.Red]: 'text-chart-4',
  [Swatch.Violet]: 'text-chart-5',
  [Swatch.Neutral]: 'text-muted-foreground',
};

/** The colour as a fill, with a foreground that keeps contrast on it (dark on yellow and green). */
export const SWATCH_FILL: Record<Swatch, string> = {
  [Swatch.Blue]: 'bg-chart-1 text-primary-foreground',
  [Swatch.Green]: 'bg-chart-2 text-background',
  [Swatch.Yellow]: 'bg-chart-3 text-background',
  [Swatch.Red]: 'bg-chart-4 text-primary-foreground',
  [Swatch.Violet]: 'bg-chart-5 text-primary-foreground',
  [Swatch.Neutral]: 'bg-muted-foreground text-background',
};
