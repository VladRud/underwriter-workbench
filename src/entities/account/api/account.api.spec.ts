import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SortOrder } from '@shared/api';

import { AccountListQuery, AccountSortField } from '../model/account.model';
import { AccountApi } from './account.api';

describe('AccountApi.list', () => {
  it('turns the query into json-server params, sending the order only with a sort field', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const query = signal<AccountListQuery>({
      name_like: ' mari ',
      sort: AccountSortField.Premium,
      order: SortOrder.Desc,
      page: 2,
      pageSize: 10,
    });
    TestBed.runInInjectionContext(() => TestBed.inject(AccountApi).list(query));
    TestBed.tick();
    expect(http.expectOne((r) => r.url === '/api/accounts').request.urlWithParams).toBe(
      '/api/accounts?name_like=mari&_sort=premium&_order=desc&_page=2&_limit=10',
    );

    query.set({ name_like: '', sort: null, order: SortOrder.Desc, page: 1, pageSize: 10 });
    TestBed.tick();
    expect(http.expectOne((r) => r.url === '/api/accounts').request.urlWithParams).toBe(
      '/api/accounts?_page=1&_limit=10',
    );
    http.verify();
  });
});

describe('AccountApi.search', () => {
  it('sends nothing for a blank term, then searches by trimmed name with a limit of 5', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const term = signal('   ');
    const http = TestBed.inject(HttpTestingController);
    TestBed.runInInjectionContext(() => TestBed.inject(AccountApi).search(term));

    TestBed.tick();
    http.expectNone(() => true);

    term.set(' mari ');
    TestBed.tick();
    const req = http.expectOne((r) => r.url === '/api/accounts');
    expect(req.request.params.get('name_like')).toBe('mari');
    expect(req.request.params.get('_limit')).toBe('5');
    http.verify();
  });
});
