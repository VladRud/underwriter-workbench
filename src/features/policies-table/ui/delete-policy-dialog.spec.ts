import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PolicyStore } from '@entities/policy';
import { aPolicy } from '@entities/policy/testing';

import { DeletePolicyDialog } from './delete-policy-dialog';

@Component({ template: '<router-outlet />', imports: [RouterOutlet] })
class Account {}

describe('DeletePolicyDialog', () => {
  const setup = async (policyId: number) => {
    const items = signal([aPolicy({ id: 1, policyNo: 'PL-2026-0001' })]);
    const store = {
      items,
      // Just what the dialog's loading state reads.
      policies: {
        status: () => 'resolved',
        hasValue: () => true,
        value: items,
        reload: () => true,
      },
      remove: vi.fn(() => Promise.resolve(true)),
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            {
              path: 'accounts/:id',
              component: Account,
              children: [{ path: 'policies/:policyId/delete', component: DeletePolicyDialog }],
            },
          ],
          withComponentInputBinding(),
        ),
        { provide: PolicyStore, useValue: store },
      ],
    });
    const harness = await RouterTestingHarness.create(`/accounts/7/policies/${policyId}/delete`);
    // The dialog renders in the overlay container, outside the fixture.
    const dialog = () => document.querySelector<HTMLElement>('[role=alertdialog]');
    const button = (name: string) =>
      [...(dialog()?.querySelectorAll('button') ?? [])].find((b) => b.textContent?.trim() === name);
    return { harness, store, dialog, button, router: TestBed.inject(Router) };
  };

  it('removes the policy through the store and closes at once', async () => {
    const { store, dialog, button, router } = await setup(1);
    expect(dialog()?.textContent).toContain('Delete policy PL-2026-0001?');

    button('Delete')?.click();
    expect(store.remove).toHaveBeenCalledWith(1);
    await vi.waitFor(() => expect(router.url).toBe('/accounts/7'));
  });

  it('says so when the account has no such policy, and deletes nothing', async () => {
    const { store, dialog, button } = await setup(99);
    expect(dialog()?.textContent).toContain('This account has no such policy.');
    expect(button('Delete')).toBeUndefined();
    expect(store.remove).not.toHaveBeenCalled();
  });
});
