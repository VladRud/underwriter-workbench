import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { aPolicy } from '../testing';
import { type PolicyDraft, PolicyStatus } from './policy.model';
import { PolicyStore } from './policy.store';

describe('PolicyStore', () => {
  // No request left unanswered or sent twice.
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  const setup = () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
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

  /** The store with two loaded policies of account 101. */
  const loaded = async () => {
    const context = setup();
    TestBed.tick();
    context.http
      .expectOne('/api/accounts/101/policies')
      .flush([aPolicy({ id: 1, premium: 100 }), aPolicy({ id: 2, policyNo: 'PL-2026-0002' })]);
    await TestBed.inject(ApplicationRef).whenStable();
    const premiums = () => context.store.items().map((policy) => `${policy.id}:${policy.premium}`);
    return { ...context, premiums };
  };
  const fail = { status: 500, statusText: 'Server error' };
  /** A new policy as the form sends it. */
  const draft = (): PolicyDraft => ({
    policyNo: 'PL-2026-0009',
    lob: 'Property',
    status: PolicyStatus.Active,
    effective: null,
    expiration: null,
    expiringTech: 0,
    expiringPremium: 0,
    renewalToTech: 0,
    renewalTech: 0,
    premium: 0,
    lossRatio: null,
  });

  it('adds a policy at once as pending, then takes the server id', async () => {
    const { store, http, premiums } = await loaded();
    const added = store.add({ ...draft(), premium: 50 });
    expect(premiums()).toEqual(['1:100', '2:0', '-1:50']);
    expect(store.isPending(-1)).toBe(true);

    const request = http.expectOne({ method: 'POST', url: '/api/policies' });
    expect(request.request.body).toMatchObject({ accountId: 101, policyNo: 'PL-2026-0009' });
    request.flush(aPolicy({ id: 9, premium: 50 }));
    expect(await added).toBe(true);
    expect(premiums()).toEqual(['1:100', '2:0', '9:50']);
    expect(store.isPending(-1)).toBe(false);
  });

  it('takes an added policy back out when the server refuses it', async () => {
    const { store, http, premiums } = await loaded();
    const added = store.add(draft());
    http.expectOne({ method: 'POST', url: '/api/policies' }).flush(null, fail);
    expect(await added).toBe(false);
    expect(premiums()).toEqual(['1:100', '2:0']);
  });

  it('shows an edit at once and puts the policy back when the server refuses', async () => {
    const { store, http, premiums } = await loaded();
    const edited = store.update(1, { ...draft(), premium: 300 });
    expect(premiums()).toEqual(['1:300', '2:0']);
    expect(store.isPending(1)).toBe(true);

    http.expectOne({ method: 'PATCH', url: '/api/policies/1' }).flush(null, fail);
    expect(await edited).toBe(false);
    expect(premiums()).toEqual(['1:100', '2:0']);
  });

  it('keeps a policy being deleted, pending, until the server confirms', async () => {
    const { store, http, premiums } = await loaded();
    const removed = store.remove(2);
    expect(premiums()).toEqual(['1:100', '2:0']);
    expect(store.isPending(2)).toBe(true);

    http.expectOne({ method: 'DELETE', url: '/api/policies/2' }).flush(null);
    expect(await removed).toBe(true);
    expect(premiums()).toEqual(['1:100']);
  });
});
