import { HttpClient, HttpContext, httpResource, HttpResourceRequest } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';
import { API_URL, SKIP_ERROR_TOAST, toHttpParams } from '@shared/api';

import { Policy, PolicyDraft } from '../model/policy.model';

/** Stateless, so it lives in root. Call resource methods from an injection context (e.g. a store field): the resource is tied to that context. */
@Injectable({ providedIn: 'root' })
export class PolicyApi {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);
  private readonly url = `${this.apiUrl}/policies`;

  /** Policies of one account; refetches when `accountId` changes. */
  list(accountId: Signal<number>) {
    return httpResource<Policy[]>(() => `${this.apiUrl}/accounts/${accountId()}/policies`, {
      defaultValue: [],
    });
  }

  /** Request for the async validator; the response is a `PolicyNoCheck`. A failed check shows no toast: the form only skips it. */
  checkUniqueRequest(policyNo: string, excludeId?: number): HttpResourceRequest {
    return {
      url: `${this.url}/check-unique`,
      params: toHttpParams({ policyNo, excludeId }),
      context: new HttpContext().set(SKIP_ERROR_TOAST, true),
    };
  }

  create(accountId: number, draft: PolicyDraft) {
    return this.http.post<Policy>(this.url, { ...draft, accountId });
  }

  update(id: number, patch: Partial<PolicyDraft>) {
    return this.http.patch<Policy>(`${this.url}/${id}`, patch);
  }

  remove(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
