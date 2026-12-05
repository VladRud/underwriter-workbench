/** Whether any of the values contains the query, ignoring case and surrounding spaces. A blank query matches all. */
export function matchesText(query: string, ...values: string[]): boolean {
  const needle = query.trim().toLowerCase();
  return !needle || values.some((value) => value.toLowerCase().includes(needle));
}
