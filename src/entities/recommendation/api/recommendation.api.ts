import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';
import { API_URL } from '@shared/api';

import { Recommendation } from '../model/recommendation.model';

/** Stateless, so it lives in root. Call resource methods from an injection context (e.g. a store field): the resource is tied to that context. */
@Injectable({ providedIn: 'root' })
export class RecommendationApi {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  /** Recommendations of one account; refetches when `accountId` changes. */
  list(accountId: Signal<number>) {
    return httpResource<Recommendation[]>(
      () => `${this.apiUrl}/accounts/${accountId()}/recommendations`,
      { defaultValue: [] },
    );
  }

  update(id: number, patch: Pick<Recommendation, 'status'>) {
    return this.http.patch<Recommendation>(`${this.apiUrl}/recommendations/${id}`, patch);
  }
}
