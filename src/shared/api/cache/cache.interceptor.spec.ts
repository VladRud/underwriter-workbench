import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { CACHE_TTL_MS, cacheInterceptor } from './cache.interceptor';

describe('cacheInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([cacheInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    vi.useRealTimers();
    backend.verify();
  });

  const get = (url = '/api/x') => firstValueFrom(http.get(url));

  it('makes one request for two readers at once and reuses the answer afterwards', async () => {
    const first = get();
    const second = get();
    backend.expectOne('/api/x').flush({ n: 1 });
    expect(await first).toEqual({ n: 1 });
    expect(await second).toEqual({ n: 1 });

    expect(await get()).toEqual({ n: 1 });
    backend.expectNone('/api/x');
  });

  it('asks again once the answer is older than the TTL', async () => {
    vi.useFakeTimers();
    const first = get();
    backend.expectOne('/api/x').flush({ n: 1 });
    await first;

    vi.advanceTimersByTime(CACHE_TTL_MS + 1);
    const again = get();
    backend.expectOne('/api/x').flush({ n: 2 });
    expect(await again).toEqual({ n: 2 });
  });

  it('keeps no failed answer, so Retry asks the server again', async () => {
    const failed = get().catch((error: unknown) => error);
    backend.expectOne('/api/x').flush(null, { status: 500, statusText: 'Error' });
    await failed;

    const retry = get();
    backend.expectOne('/api/x').flush({ n: 2 });
    expect(await retry).toEqual({ n: 2 });
  });

  it('drops every answer when a write goes out', async () => {
    const first = get();
    backend.expectOne('/api/x').flush({ n: 1 });
    await first;

    const write = firstValueFrom(http.patch('/api/y/1', {}));
    backend.expectOne('/api/y/1').flush({});
    await write;

    const after = get();
    backend.expectOne('/api/x').flush({ n: 2 });
    expect(await after).toEqual({ n: 2 });
  });

  it('still cancels a request every reader dropped', () => {
    const subscription = http.get('/api/x').subscribe();
    const request = backend.expectOne('/api/x');
    subscription.unsubscribe();
    expect(request.cancelled).toBe(true);
  });

  it('sends a dropped request again for the next reader', async () => {
    http.get('/api/x').subscribe().unsubscribe();
    expect(backend.expectOne('/api/x').cancelled).toBe(true);

    const next = get();
    backend.expectOne('/api/x').flush({ n: 1 });
    expect(await next).toEqual({ n: 1 });
  });

  it('does not reuse a GET that was out when a write went', async () => {
    const before = get();
    const write = firstValueFrom(http.post('/api/y', {}));
    backend.expectOne('/api/x').flush({ n: 1 });
    await before;
    backend.expectOne('/api/y').flush({});
    await write;

    const after = get();
    backend.expectOne('/api/x').flush({ n: 2 });
    expect(await after).toEqual({ n: 2 });
  });

  it('keeps a newer request when an older one for the same URL fails', async () => {
    const older = get().catch((error: unknown) => error);
    const oldRequest = backend.expectOne('/api/x');
    // A write clears the cache, so the next reader starts a request of its own.
    const write = firstValueFrom(http.post('/api/y', {}));
    backend.expectOne('/api/y').flush({});
    await write;
    const newer = get();
    const newRequest = backend.expectOne('/api/x');

    oldRequest.flush(null, { status: 500, statusText: 'Error' });
    await older;
    newRequest.flush({ n: 2 });
    await newer;
    expect(await get()).toEqual({ n: 2 });
    backend.expectNone('/api/x');
  });

  it('lets a forced failure (X-Mock-Fail) through to the server', async () => {
    const first = get();
    backend.expectOne('/api/x').flush({ n: 1 });
    await first;

    const forced = firstValueFrom(http.get('/api/x', { headers: { 'X-Mock-Fail': '500' } }));
    backend.expectOne('/api/x').flush({ n: 2 });
    expect(await forced).toEqual({ n: 2 });
  });
});
