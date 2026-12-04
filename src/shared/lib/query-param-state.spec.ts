import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { queryParamState } from './query-param-state';

@Component({ template: '' })
class Page {}

describe('queryParamState', () => {
  it('reads the param, writes it next to the others and leaves the default out', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'page', component: Page }])],
    });
    const harness = await RouterTestingHarness.create('/page?wq=pending&q=marine');
    const router = TestBed.inject(Router);
    const tab = TestBed.runInInjectionContext(() =>
      queryParamState('wq', (raw) => raw ?? 'assigned', 'assigned'),
    );
    expect(tab.value()).toBe('pending');

    tab.set('referrals');
    await harness.fixture.whenStable();
    expect(router.url).toBe('/page?wq=referrals&q=marine');
    expect(tab.value()).toBe('referrals');

    tab.set('assigned');
    await harness.fixture.whenStable();
    expect(router.url).toBe('/page?q=marine');
  });
});
