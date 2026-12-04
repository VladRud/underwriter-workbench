type Scalar = string | number | boolean;

export type HttpParamsRecord = Record<string, Scalar | readonly Scalar[]>;

/** Drops empty values so they never reach the query string. Arrays become repeated params. */
export function toHttpParams(params: object): HttpParamsRecord {
  const out: HttpParamsRecord = {};
  for (const [key, value] of Object.entries(params) as [
    string,
    Scalar | readonly Scalar[] | null | undefined,
  ][]) {
    if (value == null || value === '' || (Array.isArray(value) && value.length === 0)) continue;
    out[key] = value;
  }
  return out;
}
