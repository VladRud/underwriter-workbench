import { httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_URL, jsonServerParams, SortOrder } from '@shared/api';

import { NewsItem } from '../model/news.model';

/** Stateless, so it lives in root. Call resource methods from an injection context (e.g. a store field): the resource is tied to that context. */
@Injectable({ providedIn: 'root' })
export class NewsApi {
  private readonly url = `${inject(API_URL)}/news`;

  /** Newest first. */
  latest(limit = 5) {
    return httpResource<NewsItem[]>(
      () => ({
        url: this.url,
        params: jsonServerParams({ sort: 'publishedAt', order: SortOrder.Desc, pageSize: limit }),
      }),
      { defaultValue: [] },
    );
  }
}
