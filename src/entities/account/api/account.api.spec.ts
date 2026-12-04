import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AccountStatus } from '../model/account.model';
import { AccountApi } from './account.api';

describe('AccountApi.list', () => {
  it('sends a multi-value filter as repeated params', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    TestBed.runInInjectionContext(() =>
      TestBed.inject(AccountApi).list(() => ({
        status: [AccountStatus.Active, AccountStatus.Pending],
      })),
    );
    TestBed.tick();

    const req = http.expectOne((r) => r.url === '/api/accounts');
    expect(req.request.urlWithParams).toBe('/api/accounts?status=Active&status=Pending');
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
