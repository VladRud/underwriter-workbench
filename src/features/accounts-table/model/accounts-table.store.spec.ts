import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AccountSortField } from '@entities/account';
import { SortOrder } from '@shared/api';

import { AccountsTableStore } from './accounts-table.store';

@Component({ template: '' })
class Page {}

describe('AccountsTableStore', () => {
  const setup = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'dashboard', component: Page }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        AccountsTableStore,
      ],
    });
    const harness = await RouterTestingHarness.create(url);
    const store = TestBed.inject(AccountsTableStore);
    const http = TestBed.inject(HttpTestingController);
    const router = TestBed.inject(Router);
    TestBed.tick();
    // The store writes the URL without returning the navigation, so tests wait for the URL itself.
    const urlBecomes = (expected: string) => vi.waitFor(() => expect(router.url).toBe(expected));
    return { harness, store, http, urlBecomes };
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

  it("mirrors the table state in the URL next to the other blocks' params", async () => {
    const { store, urlBecomes } = await setup('/dashboard?acc-page=2&wq-filter=pending');

    store.patch({ name_like: 'mari' });
    await urlBecomes('/dashboard?wq-filter=pending&acc-name_like=mari');

    store.patch({ sort: AccountSortField.Triage, order: SortOrder.Desc });
    await urlBecomes(
      '/dashboard?wq-filter=pending&acc-name_like=mari&acc-sort=triage&acc-order=desc',
    );
  });
});
