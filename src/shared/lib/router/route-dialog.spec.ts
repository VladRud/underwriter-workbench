import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routeDialogCloser } from './route-dialog';

@Component({ template: '<router-outlet />', imports: [RouterOutlet] })
class Page {}

@Component({ template: '' })
class Dialog {
  readonly close = routeDialogCloser();
}

describe('routeDialogCloser', () => {
  it('goes back to the parent route of a multi-segment path and keeps the query', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'accounts/:id',
            component: Page,
            children: [{ path: 'policies/:policyId/edit', component: Dialog }],
          },
        ]),
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/accounts/7/policies/3/edit?pol-sort=lob');
    const dialog = harness.fixture.debugElement.query(
      (el) => el.componentInstance instanceof Dialog,
    );

    (dialog.componentInstance as Dialog).close();
    const router = TestBed.inject(Router);
    await vi.waitFor(() => expect(router.url).toBe('/accounts/7?pol-sort=lob'));
  });
});
