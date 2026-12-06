import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  type ActivatedRouteSnapshot,
  convertToParamMap,
  RedirectCommand,
  type RouterStateSnapshot,
} from '@angular/router';
import { errorInterceptor } from '@shared/api';

import { accountResolver } from './account.resolver';

describe('accountResolver', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  const resolve = (id: string) => {
    const route = { paramMap: convertToParamMap({ id }) } as ActivatedRouteSnapshot;
    const result = TestBed.runInInjectionContext(() =>
      accountResolver(route, { url: `/accounts/${id}` } as RouterStateSnapshot),
    );
    return { result: Promise.resolve(result), http: TestBed.inject(HttpTestingController) };
  };

  it('resolves the account', async () => {
    const { result, http } = resolve('101');
    http.expectOne('/api/accounts/101').flush({ id: 101, name: 'Maritime Logistics Corp' });
    expect(await result).toEqual({ id: 101, name: 'Maritime Logistics Corp' });
  });

  it('shows the not-found page for an unknown account', async () => {
    const { result, http } = resolve('999');
    http.expectOne('/api/accounts/999').flush(null, { status: 404, statusText: 'Not Found' });
    const redirect = await result;
    expect(redirect).toBeInstanceOf(RedirectCommand);
    expect((redirect as RedirectCommand).redirectTo.toString()).toBe('/not-found');
    expect((redirect as RedirectCommand).navigationBehaviorOptions?.browserUrl).toBe(
      '/accounts/999',
    );
  });

  it('lets other errors fail the navigation', async () => {
    const { result, http } = resolve('101');
    http.expectOne('/api/accounts/101').flush(null, { status: 403, statusText: 'Forbidden' });
    await expect(result).rejects.toMatchObject({ kind: 'forbidden' });
  });
});
