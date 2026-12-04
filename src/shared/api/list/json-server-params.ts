import { type HttpParamsRecord, toHttpParams } from '../http/http-params';

export enum SortOrder {
  Asc = 'asc',
  Desc = 'desc',
}

/** Sort and paging of a list request; an entity's list query adds its own filters, named as the server names them. */
export interface ListQuery<S extends string = string> {
  sort?: S | null;
  order?: SortOrder;
  page?: number;
  pageSize?: number;
}

/**
 * A list query as json-server params: filters go as they are (text trimmed), sort and paging become
 * `_sort`, `_order` (only with a sort field), `_page` and `_limit`. Empty values are dropped.
 */
export function jsonServerParams({
  sort,
  order,
  page,
  pageSize,
  ...filters
}: ListQuery): HttpParamsRecord {
  const trimmed = Object.entries(filters).map(([key, value]) => [
    key,
    typeof value === 'string' ? value.trim() : value,
  ]);
  return toHttpParams({
    ...Object.fromEntries(trimmed),
    _sort: sort,
    _order: sort ? order : undefined,
    _page: page,
    _limit: pageSize,
  });
}
