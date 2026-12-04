/** How one value reads from a URL query param and writes back. `serialize` returns `null` for the default. */
export interface UrlParam<T> {
  parse(raw: string | null): T;
  serialize(value: T): string | null;
}

/** Free text; empty by default. */
export const text = (): UrlParam<string> => ({
  parse: (raw) => raw ?? '',
  serialize: (value) => value || null,
});

/** One value out of an enum; anything else in the URL becomes `fallback`, the default. */
export function oneOf<T extends string, D extends T | null>(
  values: Record<string, T>,
  fallback: D,
): UrlParam<T | D> {
  return {
    parse: (raw) => Object.values(values).find((value) => value === raw) ?? fallback,
    serialize: (value) => (value === fallback ? null : value),
  };
}

/** A whole page number from 1; page 1 is the default. */
export const pageNumber = (): UrlParam<number> => ({
  parse: (raw) => {
    const page = Number(raw);
    return Number.isInteger(page) && page > 1 ? page : 1;
  },
  serialize: (value) => (value > 1 ? String(value) : null),
});

/** Several values as `a,b`; with `values`, anything outside them is dropped. Empty by default. */
export function listOf<T extends string = string>(values?: Record<string, T>): UrlParam<T[]> {
  const allowed = values && new Set<string>(Object.values(values));
  return {
    parse: (raw) =>
      (raw ? raw.split(',') : []).filter((value): value is T => !allowed || allowed.has(value)),
    serialize: (value) => (value.length ? value.join(',') : null),
  };
}
