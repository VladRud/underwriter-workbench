import { httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_URL } from '@shared/api';

import { Lookups } from '../model/lookups.model';

/** Stateless, so it lives in root. Call resource methods from an injection context (e.g. a store field): the resource is tied to that context. */
@Injectable({ providedIn: 'root' })
export class LookupsApi {
  private readonly url = `${inject(API_URL)}/lookups`;

  get() {
    return httpResource<Lookups>(() => this.url);
  }
}
