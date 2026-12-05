import { type HttpEvent, type HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject, InjectionToken } from '@angular/core';
import { finalize, type Observable, of, shareReplay, tap } from 'rxjs';

/** How long a GET answer is reused: going back to a page within this time shows it at once. */
export const CACHE_TTL_MS = 60_000;

interface Entry {
  expires: number;
  /** The request while it is out, shared by everyone who asks meanwhile. */
  inFlight: Observable<HttpEvent<unknown>>;
  /** The answer, once it came. */
  response?: HttpResponse<unknown>;
}

/** The app's GET answers by URL; one per app (and per test), not a module-level map. */
const CACHE = new InjectionToken<Map<string, Entry>>('HTTP_CACHE', {
  providedIn: 'root',
  factory: () => new Map(),
});

/**
 * GET answers are shared and reused for `CACHE_TTL_MS`: two blocks asking for the same URL at once make one request
 * (`shareReplay`), and coming back to a page reuses the answer. A failed request is not kept, so Retry asks again.
 * Any write (POST, PATCH, PUT, DELETE) drops everything, before it goes and once it answers, so no list shows
 * data older than the last change. Cancellation still works: a request every reader dropped is cancelled.
 * The key is the URL only: requests to one URL are assumed to differ in nothing else (true for this app's API).
 */
export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  const cache = inject(CACHE);
  if (req.method !== 'GET') {
    cache.clear();
    return next(req).pipe(finalize(() => cache.clear()));
  }
  // A forced failure (the mock API's X-Mock-Fail) must reach the server.
  if (req.headers.has('X-Mock-Fail')) return next(req);
  const now = Date.now();
  // Old answers go, so the map holds at most one minute of distinct URLs.
  for (const [key, entry] of cache) if (entry.response && entry.expires <= now) cache.delete(key);

  const key = req.urlWithParams;
  const hit = cache.get(key);
  if (hit && hit.expires > now) return hit.response ? of(hit.response) : hit.inFlight;

  const entry: Entry = {
    expires: now + CACHE_TTL_MS,
    inFlight: next(req).pipe(
      tap({
        next: (event) => {
          if (event instanceof HttpResponse) entry.response = event;
        },
        // Only this entry: a newer request for the same URL may have taken its place meanwhile.
        error: () => cache.get(key) === entry && cache.delete(key),
      }),
      // refCount: a request nobody waits for any more is cancelled (last request wins); the next reader sends it again.
      shareReplay({ bufferSize: 1, refCount: true }),
    ),
  };
  cache.set(key, entry);
  return entry.inFlight;
};
