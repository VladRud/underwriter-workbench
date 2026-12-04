import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ToastService } from '@shared/lib';
import { catchError, retry, throwError, timer } from 'rxjs';

import { ApiErrorKind, mapHttpError, SKIP_ERROR_TOAST } from './api-error';

const isTransient = (error: unknown) =>
  error instanceof HttpErrorResponse && (error.status === 0 || error.status >= 500);

/** One retry for GET on network or 5xx, then HttpErrorResponse → ApiError and a toast. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  return next(req).pipe(
    retry({
      count: req.method === 'GET' ? 1 : 0,
      delay: (error: unknown) => (isTransient(error) ? timer(300) : throwError(() => error)),
    }),
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) return throwError(() => error);
      const apiError = mapHttpError(error);
      if (apiError.kind !== ApiErrorKind.NotFound && !req.context.get(SKIP_ERROR_TOAST)) {
        toast.error(apiError.message);
      }
      return throwError(() => apiError);
    }),
  );
};
