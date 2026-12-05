import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AccountStore } from '@entities/account';
import { RecommendationStatus } from '@entities/recommendation';

import { RecommendationsStore } from './recommendations.store';

describe('RecommendationsStore', () => {
  it('shows a recommendation applied at once and takes it back when the server refuses', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        RecommendationsStore,
        { provide: AccountStore, useValue: { id: signal(101) } },
      ],
    });
    const store = TestBed.inject(RecommendationsStore);
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick();
    http
      .expectOne('/api/accounts/101/recommendations')
      .flush([{ id: 1, accountId: 101, title: 'Offer', rationale: '', status: 'open' }]);
    await TestBed.inject(ApplicationRef).whenStable();
    const status = () => store.recommendations.value()[0].status;

    const applied = store.apply(1);
    expect(status()).toBe(RecommendationStatus.Applied);
    expect(store.isPending(1)).toBe(true);
    http
      .expectOne({ method: 'PATCH', url: '/api/recommendations/1' })
      .flush(null, { status: 500, statusText: 'Server error' });

    expect(await applied).toBe(false);
    expect(status()).toBe(RecommendationStatus.Open);
  });
});
