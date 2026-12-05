import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OptimisticService } from '@shared/lib';

import { PolicyStore } from './policy.store';

describe('PolicyStore', () => {
  const setup = () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), OptimisticService],
    });
    const accountId = signal(101);
    const store = TestBed.runInInjectionContext(() => new PolicyStore(accountId));
    return { store, accountId, http: TestBed.inject(HttpTestingController) };
  };

  it('loads the policies of the current account and follows the account id', () => {
    const { accountId, http } = setup();
    TestBed.tick();
    http.expectOne('/api/accounts/101/policies').flush([]);

    accountId.set(102);
    TestBed.tick();
    http.expectOne('/api/accounts/102/policies').flush([]);
  });

  it('forgets the selected policy when the account changes', () => {
    const { store, accountId } = setup();
    store.select(1);
    expect(store.selectedId()).toBe(1);

    accountId.set(102);
    expect(store.selectedId()).toBeNull();
  });
});
