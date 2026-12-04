import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { PolicyDraft, PolicyStatus } from '../model/policy.model';
import { PolicyApi } from './policy.api';

describe('PolicyApi', () => {
  const accountId = signal(101);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('lists one account and refetches when the account id changes', () => {
    const http = TestBed.inject(HttpTestingController);
    TestBed.runInInjectionContext(() => TestBed.inject(PolicyApi).list(accountId));

    TestBed.tick();
    http.expectOne('/api/accounts/101/policies').flush([]);

    accountId.set(102);
    TestBed.tick();
    http.expectOne('/api/accounts/102/policies');
    http.verify();
  });

  it('creates the policy under the given account', async () => {
    const http = TestBed.inject(HttpTestingController);
    const draft: PolicyDraft = {
      policyNo: 'PL-2026-0100',
      lob: 'Property',
      status: PolicyStatus.Pending,
      effective: null,
      expiration: null,
      expiringTech: 0,
      expiringPremium: 0,
      renewalToTech: 0,
      renewalTech: 0,
      premium: 1000,
      lossRatio: null,
    };
    const saved = firstValueFrom(TestBed.inject(PolicyApi).create(103, draft));

    const req = http.expectOne({ method: 'POST', url: '/api/policies' });
    expect(req.request.body).toEqual({ ...draft, accountId: 103 });
    req.flush({ id: 1 });
    await saved;
  });
});
