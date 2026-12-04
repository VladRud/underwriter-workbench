import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AccountListParams, AccountStatus } from '../model/account.model';
import { AccountApi } from './account.api';

describe('AccountApi.list', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('stays idle without params, then sends repeated params and drops empty ones', async () => {
    const params = signal<AccountListParams | undefined>(undefined);
    const http = TestBed.inject(HttpTestingController);
    const list = TestBed.runInInjectionContext(() => TestBed.inject(AccountApi).list(params));

    TestBed.tick();
    http.expectNone(() => true);

    params.set({
      name_like: '',
      status: [AccountStatus.Active, AccountStatus.Pending],
      appetite: [],
      _page: 2,
      _limit: 10,
    });
    TestBed.tick();
    const req = http.expectOne((r) => r.url === '/api/accounts');
    expect(req.request.params.getAll('status')).toEqual(['Active', 'Pending']);
    expect(req.request.params.keys().sort()).toEqual(['_limit', '_page', 'status']);

    req.flush([{ id: 101 }], { headers: { 'X-Total-Count': '12' } });
    await TestBed.inject(ApplicationRef).whenStable();
    expect(list.value()).toEqual([{ id: 101 }]);
    expect(list.headers()?.get('X-Total-Count')).toBe('12');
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
