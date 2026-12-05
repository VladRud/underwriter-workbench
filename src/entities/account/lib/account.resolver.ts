import { inject } from '@angular/core';
import { RedirectCommand, type ResolveFn, Router } from '@angular/router';
import { ApiError, ApiErrorKind } from '@shared/api';
import { PATHS } from '@shared/config';
import { firstValueFrom } from 'rxjs';

import { AccountApi } from '../api/account.api';
import type { Account } from '../model/account.model';

/** The route data key the account is resolved under; `AccountStore` reads it. */
export const ACCOUNT_KEY = 'account';

/** Loads `/accounts/:id` before the page opens. An unknown account shows the not-found page and keeps its URL. */
export const accountResolver: ResolveFn<Account> = async (route) => {
  const router = inject(Router);
  const request = inject(AccountApi).get(Number(route.paramMap.get('id')));
  try {
    return await firstValueFrom(request);
  } catch (error) {
    if (error instanceof ApiError && error.kind === ApiErrorKind.NotFound) {
      return new RedirectCommand(router.parseUrl(`/${PATHS.notFound}`), {
        skipLocationChange: true,
      });
    }
    throw error;
  }
};
