/** A way to group a table's rows, as the Group menu shows it: the row field, its label, and labels for its values. */
export interface GroupOption<K extends string = string> {
  key: K;
  label: string;
  /** How a value of the field is shown as a group heading, where it differs from the value itself. */
  labels?: Readonly<Record<string, string>>;
}

/** Rows that share one value of the grouped field; `value` and `label` are `null` when the table isn't grouped. */
export interface RowGroup<T> {
  value: string | null;
  label: string | null;
  rows: T[];
}

/**
 * Splits the rows by the grouped field `key`, groups in the order their first rows come (a server that sorts
 * by the group first sends them in order); one unnamed group when `key` is `null`.
 * The headings come from the matching option's `labels`.
 */
export function groupRows<K extends string, T extends Record<K, unknown>>(
  rows: readonly T[],
  key: K | null,
  options: readonly GroupOption<K>[],
): RowGroup<T>[] {
  if (key === null) return [{ value: null, label: null, rows: [...rows] }];
  const labels = options.find((option) => option.key === key)?.labels;
  const groups = new Map<string, RowGroup<T>>();
  for (const row of rows) {
    const value = String(row[key]);
    const group = groups.get(value);
    if (group) group.rows.push(row);
    else groups.set(value, { value, label: labels?.[value] ?? value, rows: [row] });
  }
  return [...groups.values()];
}
