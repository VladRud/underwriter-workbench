import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { type Account, AccountGroupField, NewAccountStore } from '@entities/account';
import { LookupsStore } from '@entities/lookups';

import { AccountsTableStore } from './accounts-table.store';

@Component({ template: '' })
class Page {}

describe('AccountsTableStore', () => {
  // No request left unanswered or sent twice.
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  const setup = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'dashboard', component: Page }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        AccountsTableStore,
        NewAccountStore,
        // The Filter menu's lines; not what these tests are about.
        { provide: LookupsStore, useValue: { lobs: signal([]) } },
      ],
    });
    const harness = await RouterTestingHarness.create(url);
    const store = TestBed.inject(AccountsTableStore);
    const http = TestBed.inject(HttpTestingController);
    const router = TestBed.inject(Router);
    TestBed.tick();
    // The store writes the URL without returning the navigation, so tests wait for the URL itself.
    const urlBecomes = (expected: string) => vi.waitFor(() => expect(router.url).toBe(expected));
    return { harness, store, http, urlBecomes, newAccounts: TestBed.inject(NewAccountStore) };
  };

  it('requests the page from the URL and counts pages from X-Total-Count', async () => {
    const { harness, store, http } = await setup(
      '/dashboard?acc-page=2&acc-sort=premium&acc-order=desc',
    );

    const req = http.expectOne((r) => r.url === '/api/accounts');
    expect(req.request.urlWithParams).toBe(
      '/api/accounts?_sort=premium&_order=desc&_page=2&_limit=10',
    );
    req.flush([], { headers: { 'X-Total-Count': '12' } });
    await harness.fixture.whenStable();

    expect(store.total()).toBe(12);
    expect(store.pageCount()).toBe(2);
  });

  it('sends the filters from the URL as repeated params and knows they are on', async () => {
    const { store, http } = await setup(
      '/dashboard?acc-status=Active,Pending&acc-primaryLob=Marine%20Cargo&acc-appetite=junk',
    );
    expect(http.expectOne((r) => r.url === '/api/accounts').request.urlWithParams).toBe(
      '/api/accounts?status=Active&status=Pending&primaryLob=Marine%20Cargo&_page=1&_limit=10',
    );
    expect(store.filtersOn()).toBe(true);
    expect(store.filtersOn(['status', 'appetite', 'primaryLob'])).toBe(true);
  });

  it('has no pages after a failed load', async () => {
    const { harness, store, http } = await setup('/dashboard');
    http
      .expectOne((r) => r.url === '/api/accounts')
      .flush([], { headers: { 'X-Total-Count': '12' } });
    await harness.fixture.whenStable();
    expect(store.pageCount()).toBe(2);

    store.patch({ page: 2 });
    TestBed.tick();
    http
      .expectOne((r) => r.url === '/api/accounts')
      .flush(null, { status: 404, statusText: 'Not found' });
    await harness.fixture.whenStable();
    expect(store.pageCount()).toBe(1);
  });

  it('cancels the request still out when a newer one starts', async () => {
    const { store, http } = await setup('/dashboard');
    const first = http.expectOne((r) => r.url === '/api/accounts');

    store.patch({ page: 2 });
    TestBed.tick();
    expect(first.cancelled).toBe(true);
    http.expectOne((r) => r.url === '/api/accounts' && r.params.get('_page') === '2');
  });

  it('searches once typing stops, not on every keystroke', async () => {
    vi.useFakeTimers();
    try {
      const { store, http } = await setup('/dashboard');
      http.expectOne((r) => r.url === '/api/accounts').flush([]);

      for (const text of ['m', 'ma', 'mar']) {
        store.searchText.set(text);
        await vi.advanceTimersByTimeAsync(100);
      }
      TestBed.tick();
      http.expectNone((r) => r.url === '/api/accounts');

      await vi.advanceTimersByTimeAsync(300);
      TestBed.tick();
      const req = http.expectOne((r) => r.url === '/api/accounts');
      expect(req.request.params.get('name_like')).toBe('mar');
    } finally {
      vi.useRealTimers();
    }
  });

  it('groups through the server sort and keeps the group in the URL', async () => {
    const { harness, store, http, urlBecomes } = await setup('/dashboard?acc-sort=name');
    http.expectOne((r) => r.url === '/api/accounts').flush([]);

    store.patch({ group: AccountGroupField.Status });
    TestBed.tick();
    const req = http.expectOne((r) => r.url === '/api/accounts');
    expect(req.request.urlWithParams).toBe(
      '/api/accounts?_sort=status,name&_order=asc,asc&_page=1&_limit=10',
    );
    req.flush([
      { id: 1, status: 'Active' },
      { id: 2, status: 'Pending' },
    ] as Account[]);
    await harness.fixture.whenStable();
    expect(store.rowGroups().map((group) => group.label)).toEqual(['Active', 'Pending']);
    await urlBecomes('/dashboard?acc-sort=name&acc-group=status');
  });

  it('loads the page again once an account is created on the page', async () => {
    const { harness, http, newAccounts } = await setup('/dashboard');
    http.expectOne((r) => r.url === '/api/accounts').flush([]);
    await harness.fixture.whenStable();

    const created = newAccounts.create({
      name: 'Acme',
      segment: 'Mid-Market',
      primaryLob: 'Property',
      broker: 'Aon Risk',
      renewalDate: '2030-01-01',
      premium: 1000,
    });
    http.expectOne({ method: 'POST', url: '/api/accounts' }).flush({ id: 200, name: 'Acme' });
    await created;
    TestBed.tick();
    http.expectOne((r) => r.method === 'GET' && r.url === '/api/accounts');
  });
});
