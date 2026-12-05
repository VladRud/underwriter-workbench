import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AccountStore } from '@entities/account';
import { type Policy, PolicyStatus, PolicyStore } from '@entities/policy';
import { aPolicy } from '@entities/policy/testing';
import { OptimisticService } from '@shared/lib';

import { PoliciesTableStore } from './policies-table.store';

const policy = (id: number, changes: Partial<Policy>): Policy =>
  aPolicy({ id, policyNo: `PL-2026-000${id}`, premium: 100, ...changes });

describe('PoliciesTableStore', () => {
  const setup = async () => {
    const id = signal(101);
    TestBed.configureTestingModule({
      providers: [
        OptimisticService,
        provideHttpClient(),
        provideHttpClientTesting(),
        PoliciesTableStore,
        { provide: AccountStore, useValue: { id } },
        { provide: PolicyStore, useFactory: () => new PolicyStore(inject(AccountStore).id) },
      ],
    });
    const store = TestBed.inject(PoliciesTableStore);
    TestBed.tick();
    TestBed.inject(HttpTestingController)
      .expectOne('/api/accounts/101/policies')
      .flush([
        policy(1, { lob: 'Marine Cargo', premium: 600 }),
        policy(2, { lob: 'Umbrella', status: PolicyStatus.Pending, premium: 300 }),
      ]);
    await TestBed.inject(ApplicationRef).whenStable();
    return { store, policies: TestBed.inject(PolicyStore) };
  };

  it('filters by search, status and line, and totals only the rows shown', async () => {
    const { store } = await setup();
    expect(store.totals().premium).toBe(900);

    store.toggle('lob', 'Umbrella');
    expect(store.filteredPolicies().map((p) => p.id)).toEqual([2]);
    expect(store.totals()).toMatchObject({ count: 1, premium: 300 });

    store.clearFilters();
    store.patch({ text: '0001' });
    expect(store.filteredPolicies().map((p) => p.id)).toEqual([1]);
    expect(store.filterMenu()[1].options).toEqual(['Marine Cargo', 'Umbrella']);
  });

  it('drops the filters that hide a policy selected on a card', async () => {
    const { store, policies } = await setup();
    store.toggle('status', PolicyStatus.Pending);
    policies.select(1);
    TestBed.tick();
    expect(store.filtersOn()).toBe(false);
    expect(store.filteredPolicies().map((p) => p.id)).toEqual([1, 2]);
  });

  it('shows a policy selected again after the filters hid it', async () => {
    const { store, policies } = await setup();
    policies.select(2);
    TestBed.tick();
    store.toggle('lob', 'Marine Cargo');
    expect(store.filteredPolicies().map((p) => p.id)).toEqual([1]);

    policies.select(2);
    TestBed.tick();
    expect(store.filtersOn()).toBe(false);
  });
});
