import { Component, createEnvironmentInjector, EnvironmentInjector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { pageNumber, text } from './url-param';
import { syncWithUrl } from './url-sync';

@Component({ template: '' })
class Page {}

describe('syncWithUrl', () => {
  const setup = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'page', component: Page }])],
    });
    const harness = await RouterTestingHarness.create(url);
    const router = TestBed.inject(Router);
    // The block's injector: destroying it stands for leaving the page.
    const injector = createEnvironmentInjector([], TestBed.inject(EnvironmentInjector));
    const state = signal({ q: '', page: 1 });
    injector.runInContext(() =>
      syncWithUrl(state, (value) => state.set(value), 'x', { q: text(), page: pageNumber() }),
    );
    TestBed.tick();
    // The sync navigates on its own, so tests wait for the URL itself.
    const urlBecomes = (expected: string) => vi.waitFor(() => expect(router.url).toBe(expected));
    return { harness, router, state, injector, urlBecomes };
  };

  it('starts from the URL at once', async () => {
    const { state } = await setup('/page?x-q=mari&x-page=2');
    expect(state()).toEqual({ q: 'mari', page: 2 });
  });

  it('writes the state next to the other params and leaves defaults out', async () => {
    const { state, urlBecomes } = await setup('/page?x-page=2&other=1');
    state.set({ q: 'north', page: 1 });
    TestBed.tick();
    await urlBecomes('/page?other=1&x-q=north');
  });

  it('reads navigations it did not make, such as a link', async () => {
    const { state, harness } = await setup('/page');
    await harness.navigateByUrl('/page?x-q=link');
    expect(state()).toEqual({ q: 'link', page: 1 });
  });

  it('skips a navigation that changed only other params', async () => {
    const { state, harness } = await setup('/page?x-q=mari');
    const before = state();
    await harness.navigateByUrl('/page?x-q=mari&other=1');
    expect(state()).toBe(before);
  });

  it('stops with its injector', async () => {
    const { state, harness, router, injector } = await setup('/page');
    injector.destroy();

    state.set({ q: 'gone', page: 1 });
    TestBed.tick();
    await harness.fixture.whenStable();
    expect(router.url).toBe('/page');

    await harness.navigateByUrl('/page?x-q=link');
    expect(state().q).toBe('gone');
  });
});
