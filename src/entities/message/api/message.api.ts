import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';
import { API_URL, jsonServerParams, SortOrder } from '@shared/api';

import { Message } from '../model/message.model';

/** Stateless, so it lives in root. Call resource methods from an injection context (e.g. a store field): the resource is tied to that context. */
@Injectable({ providedIn: 'root' })
export class MessageApi {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  /** Messages of one account, newest first; refetches when `accountId` changes. */
  list(accountId: Signal<number>) {
    return httpResource<Message[]>(
      () => ({
        url: `${this.apiUrl}/accounts/${accountId()}/messages`,
        params: jsonServerParams({ sort: 'sentAt', order: SortOrder.Desc }),
      }),
      { defaultValue: [] },
    );
  }

  update(id: number, patch: Partial<Pick<Message, 'replies' | 'status'>>) {
    return this.http.patch<Message>(`${this.apiUrl}/messages/${id}`, patch);
  }
}
