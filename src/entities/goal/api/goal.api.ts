import { httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_URL } from '@shared/api';

import { Goal } from '../model/goal.model';

/** Stateless, so it lives in root. Call resource methods from an injection context (e.g. a store field): the resource is tied to that context. */
@Injectable({ providedIn: 'root' })
export class GoalApi {
  private readonly url = `${inject(API_URL)}/goals`;

  list() {
    return httpResource<Goal[]>(() => this.url, { defaultValue: [] });
  }
}
