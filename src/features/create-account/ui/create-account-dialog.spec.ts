import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NewAccountStore } from '@entities/account';
import { LookupsStore } from '@entities/lookups';
import { ToastService } from '@shared/lib';

import { CreateAccountDialog } from './create-account-dialog';

@Component({ template: '<router-outlet />', imports: [RouterOutlet] })
class Dashboard {}

@Component({ template: '' })
class Elsewhere {}

describe('CreateAccountDialog', () => {
  const setup = async (create: () => Promise<{ id: number; name: string }>) => {
    const toast = { success: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'dashboard',
            component: Dashboard,
            children: [{ path: 'new-account', component: CreateAccountDialog }],
          },
          { path: 'elsewhere', component: Elsewhere },
        ]),
        { provide: NewAccountStore, useValue: { create: vi.fn(create) } },
        {
          provide: LookupsStore,
          useValue: {
            segments: signal(['Mid-market']),
            lobs: signal(['Property']),
            brokers: signal(['Marsh']),
          },
        },
        { provide: ToastService, useValue: toast },
      ],
    });
    const harness = await RouterTestingHarness.create('/dashboard/new-account?acc-status=Active');
    const router = TestBed.inject(Router);
    // The dialog renders in the overlay container, outside the fixture.
    const field = <T extends HTMLElement>(id: string) =>
      document.querySelector<T>(`[role=dialog] #${id}`)!;
    const set = (id: string, value: string) => {
      const control = field<HTMLInputElement | HTMLSelectElement>(id);
      control.value = value;
      control.dispatchEvent(new Event('input'));
      control.dispatchEvent(new Event('change'));
    };
    const submit = async () => {
      set('account-name', 'Acme Freight');
      set('account-segment', 'Mid-market');
      set('account-lob', 'Property');
      set('account-broker', 'Marsh');
      set('account-renewal', '2099-01-01');
      set('account-premium', '1000');
      field<HTMLButtonElement>('account-premium')
        .closest('form')!
        .dispatchEvent(new Event('submit', { cancelable: true }));
      await harness.fixture.whenStable();
    };
    return { harness, router, toast, submit, store: TestBed.inject(NewAccountStore) };
  };

  it('creates the account, offers a toast that opens it, and goes back to the dashboard', async () => {
    const { router, toast, submit, store } = await setup(() =>
      Promise.resolve({ id: 113, name: 'Acme Freight' }),
    );
    await submit();

    expect(store.create).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Acme Freight', premium: 1000, renewalDate: '2099-01-01' }),
    );
    expect(toast.success).toHaveBeenCalledWith('Acme Freight created.', expect.anything());
    await vi.waitFor(() => expect(router.url).toBe('/dashboard?acc-status=Active'));
  });

  it('stays open, with what was typed, when the server refuses', async () => {
    const { router, toast, submit, store } = await setup(() => Promise.reject(new Error('500')));
    await submit();
    expect(store.create).toHaveBeenCalled();

    expect(toast.success).not.toHaveBeenCalled();
    expect(router.url).toBe('/dashboard/new-account?acc-status=Active');
    expect(document.querySelector<HTMLInputElement>('[role=dialog] #account-name')?.value).toBe(
      'Acme Freight',
    );
  });

  it('does not navigate when the answer comes after the user left', async () => {
    let answer!: (account: { id: number; name: string }) => void;
    const { harness, router, submit } = await setup(
      () => new Promise((resolve) => (answer = resolve)),
    );
    await submit();
    await harness.navigateByUrl('/elsewhere');

    answer({ id: 113, name: 'Acme Freight' });
    await harness.fixture.whenStable();
    expect(router.url).toBe('/elsewhere');
  });
});
