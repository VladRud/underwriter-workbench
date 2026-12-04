import { type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_URL } from '@shared/api';

/** The mock API answers 401 without this header. Only our API gets the token. */
export const authInterceptor: HttpInterceptorFn = (req, next) =>
  req.url.startsWith(inject(API_URL))
    ? next(req.clone({ setHeaders: { Authorization: 'Bearer mock-token' } }))
    : next(req);
