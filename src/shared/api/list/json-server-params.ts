import { type HttpParamsRecord, toHttpParams } from '../http/http-params';

export enum SortOrder {
  Asc = 'asc',
  Desc = 'desc',
}

/** Sort, group and paging of a list request; an entity's list query adds its own filters, named as the server names them. */
export interface ListQuery<S extends string = string, G extends string = string> {
  sort?: S | null;
  order?: SortOrder;
  /**
   * The grouped field: to the server only a sort that comes first (ascending, before `sort`),
   * so each group's rows come together and in order across pages.
   */
  group?: G | null;
  page?: number;
  pageSize?: number;
}

/**
 * A list query as json-server params: filters go as they are (text trimmed), sort and paging become
 * `_sort`, `_order` (only with a sort field), `_page` and `_limit`; a group sorts first (`_sort=group,sort&_order=asc,order`).
 * Empty values are dropped.
 */
export function jsonServerParams({
  sort,
  order,
  group,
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
    _sort: group ? [group, sort].filter(Boolean).join(',') : sort,
    // A group sorts ascending, then the sort field in its own order; no order without a sort.
    _order: [group && SortOrder.Asc, sort && order].filter(Boolean).join(',') || undefined,
    _page: page,
    _limit: pageSize,
  });
}
