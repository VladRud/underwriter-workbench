import { inject } from '@angular/core';
import { type CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { PATHS } from '@shared/config';

import { AuthStore } from '../model/auth.store';
import { type Role } from '../model/session.model';

/** Lets only `role` in; everyone else lands on /forbidden. */
export const roleGuard =
  (role: Role): CanActivateFn =>
  () =>
    inject(AuthStore).role() === role ||
    new RedirectCommand(inject(Router).parseUrl(`/${PATHS.forbidden}`));
