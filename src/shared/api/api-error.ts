import { HttpContextToken, HttpErrorResponse } from '@angular/common/http';

export enum ApiErrorKind {
  Network = 'network',
  Unauthorized = 'unauthorized',
  Forbidden = 'forbidden',
  NotFound = 'not-found',
  Validation = 'validation',
  Server = 'server',
}

/** What every failed request turns into after `errorInterceptor`. */
export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Set on requests that show their own toast (async validator, mutations). */
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export function mapHttpError(error: HttpErrorResponse): ApiError {
  const { status } = error;
  if (status === 0) return new ApiError(ApiErrorKind.Network, status, "Can't reach the server.");
  if (status === 401) return new ApiError(ApiErrorKind.Unauthorized, status, 'Session expired.');
  if (status === 403) {
    return new ApiError(ApiErrorKind.Forbidden, status, "You don't have permission to do that.");
  }
  if (status === 404) return new ApiError(ApiErrorKind.NotFound, status, 'Not found.');
  if (status === 400 || status === 409 || status === 422) {
    const body: unknown = error.error;
    const message =
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof body.message === 'string'
        ? body.message
        : 'The data is not valid.';
    return new ApiError(ApiErrorKind.Validation, status, message);
  }
  return new ApiError(ApiErrorKind.Server, status, 'Something went wrong. Try again.');
}
