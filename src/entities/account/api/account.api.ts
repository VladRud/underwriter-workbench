import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_URL, toHttpParams } from '@shared/api';

import { Account, AccountListParams, NewAccount } from '../model/account.model';

/** Stateless, so it lives in root. Call resource methods from an injection context (e.g. a store field): the resource is tied to that context. */
@Injectable({ providedIn: 'root' })
export class AccountApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/accounts`;

  /** Total count is in the `X-Total-Count` header. Returning `undefined` from `params` keeps it idle. */
  list(params: () => AccountListParams | undefined) {
    return httpResource<Account[]>(
      () => {
        const p = params();
        return p && { url: this.url, params: toHttpParams(p) };
      },
      { defaultValue: [] },
    );
  }

  get(id: number) {
    return this.http.get<Account>(`${this.url}/${id}`);
  }

  create(body: NewAccount) {
    return this.http.post<Account>(this.url, body);
  }
}
