/** A `YYYY-MM` month as its short English name: "2025-03" → "Mar". */
export function shortMonth(month: string): string {
  return new Date(`${month}-01T00:00:00Z`).toLocaleString('en-US', {
    month: 'short',
    timeZone: 'UTC',
  });
}
