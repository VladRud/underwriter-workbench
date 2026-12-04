import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_URL, jsonServerParams } from '@shared/api';

import { Account, AccountListQuery, NewAccount } from '../model/account.model';

/** Stateless, so it lives in root. Call resource methods from an injection context (e.g. a store field): the resource is tied to that context. */
@Injectable({ providedIn: 'root' })
export class AccountApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/accounts`;

  /** The total count is in the `X-Total-Count` header. Returning `undefined` from `query` keeps it idle. */
  list(query: () => AccountListQuery | undefined) {
    return httpResource<Account[]>(
      () => {
        const q = query();
        return (
          q && {
            url: this.url,
            params: jsonServerParams(q),
          }
        );
      },
      { defaultValue: [] },
    );
  }

  /** Name search for the header, up to 5 results. A blank term sends no request. */
  search(term: () => string) {
    return this.list(() => {
      const name = term().trim();
      return name ? { name_like: name, pageSize: 5 } : undefined;
    });
  }

  get(id: number) {
    return this.http.get<Account>(`${this.url}/${id}`);
  }

  create(body: NewAccount) {
    return this.http.post<Account>(this.url, body);
  }
}
