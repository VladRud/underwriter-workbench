import { TestBed } from '@angular/core/testing';
import {
  type ActivatedRouteSnapshot,
  RedirectCommand,
  type RouterStateSnapshot,
} from '@angular/router';

import { AuthStore } from '../model/auth.store';
import { Role } from '../model/session.model';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  const run = () =>
    TestBed.runInInjectionContext(() =>
      roleGuard(Role.Underwriter)({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

  it('lets the underwriter in', () => {
    expect(run()).toBe(true);
  });

  it('sends a viewer to /forbidden', () => {
    TestBed.inject(AuthStore).switchRole(Role.Viewer);
    const result = run();
    expect(result).toBeInstanceOf(RedirectCommand);
    expect((result as RedirectCommand).redirectTo.toString()).toBe('/forbidden');
  });
});
