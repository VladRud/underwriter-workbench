import {
  HttpClient,
  HttpContext,
  httpResource,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ToastService } from '@shared/lib';
import { firstValueFrom } from 'rxjs';

import { ApiError, ApiErrorKind, SKIP_ERROR_TOAST } from './api-error';
import { errorInterceptor } from './error.interceptor';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  const toast = { error: vi.fn(), success: vi.fn() };

  beforeEach(() => {
    vi.useFakeTimers();
    toast.error.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: ToastService, useValue: toast },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    backend.verify();
    vi.useRealTimers();
  });

  const fail = (status: number, body: object | null = null) =>
    backend.expectOne('/api/x').flush(body, { status, statusText: 'Error' });

  it('retries a GET once on 5xx, then turns the error into an ApiError with a toast', async () => {
    const result = firstValueFrom(http.get('/api/x')).catch((e: unknown) => e);
    fail(500);
    await vi.advanceTimersByTimeAsync(300);
    fail(503);

    const error = await result;
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ kind: ApiErrorKind.Server, status: 503 });
    expect(toast.error).toHaveBeenCalledExactlyOnceWith('Something went wrong. Try again.');
  });

  it('does not retry a POST and shows the server message for 409', async () => {
    const result = firstValueFrom(http.post('/api/x', {})).catch((e: unknown) => e);
    fail(409, { message: 'Policy number PL-1 is already in use.' });

    expect(await result).toMatchObject({ kind: ApiErrorKind.Validation, status: 409 });
    expect(toast.error).toHaveBeenCalledWith('Policy number PL-1 is already in use.');
  });

  it('does not retry a 4xx GET and shows no toast for 404', async () => {
    const result = firstValueFrom(http.get('/api/x')).catch((e: unknown) => e);
    fail(404);

    expect(await result).toMatchObject({ kind: ApiErrorKind.NotFound });
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('skips the toast when the request sets SKIP_ERROR_TOAST', async () => {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    const result = firstValueFrom(http.patch('/api/x', {}, { context })).catch((e: unknown) => e);
    fail(500);

    expect(await result).toMatchObject({ kind: ApiErrorKind.Server });
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('reaches httpResource.error() as the ApiError itself, not wrapped', async () => {
    const res = httpResource(() => '/api/x', { injector: TestBed.inject(Injector) });
    TestBed.tick();
    fail(422, { message: 'Bad input.' });
    await vi.advanceTimersByTimeAsync(0);

    expect(res.error()).toBeInstanceOf(ApiError);
    expect(res.error()).toMatchObject({ kind: ApiErrorKind.Validation, message: 'Bad input.' });
  });

  it('treats 400 as a validation error', async () => {
    const result = firstValueFrom(http.get('/api/x')).catch((e: unknown) => e);
    fail(400);

    expect(await result).toMatchObject({ kind: ApiErrorKind.Validation, status: 400 });
  });
});
