import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_URL, jsonServerParams, SortOrder } from '@shared/api';

import { Task } from '../model/task.model';

/** Stateless, so it lives in root. Call resource methods from an injection context (e.g. a store field): the resource is tied to that context. */
@Injectable({ providedIn: 'root' })
export class TaskApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/workQueue`;

  /** Newest first. */
  list() {
    return httpResource<Task[]>(
      () => ({
        url: this.url,
        params: jsonServerParams({ sort: 'createdAt', order: SortOrder.Desc }),
      }),
      { defaultValue: [] },
    );
  }

  update(id: number, patch: Pick<Task, 'status'>) {
    return this.http.patch<Task>(`${this.url}/${id}`, patch);
  }
}
