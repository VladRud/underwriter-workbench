import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LookupsStore } from '@entities/lookups';
import { PolicyStatus, PolicyStore } from '@entities/policy';
import { aPolicy } from '@entities/policy/testing';

import { UNIQUE_CHECK_DEBOUNCE } from '../model/policy.schema';
import { PolicyFormDialog } from './policy-form-dialog';

describe('PolicyFormDialog', () => {
  // The number check's debounce runs on fake time.
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    TestBed.inject(HttpTestingController).verify();
  });

  const setup = (policyId: string) => {
    const items = signal([
      aPolicy({
        id: 1,
        policyNo: 'PL-2026-0001',
        lob: 'Property',
        effective: '2026-01-01',
        expiration: '2027-01-01',
        premium: 1000,
      }),
    ]);
    const store = {
      items,
      // Just what the dialog's loading state reads.
      policies: {
        status: () => 'resolved',
        hasValue: () => true,
        value: items,
        reload: () => true,
      },
      add: vi.fn(),
      update: vi.fn(),
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PolicyStore, useValue: store },
        { provide: LookupsStore, useValue: { lobs: signal(['Property']) } },
      ],
    });
    const fixture = TestBed.createComponent(PolicyFormDialog);
    fixture.componentRef.setInput('policyId', policyId);
    fixture.detectChanges();
    // The dialog renders in the overlay container, outside the fixture.
    const dialog = () => document.querySelector<HTMLElement>('[role=dialog]');
    const save = () => dialog()?.querySelector<HTMLButtonElement>('button[type=submit]');
    const http = TestBed.inject(HttpTestingController);
    /** Lets the debounce pass; returns the number check that goes out. */
    const checkGoesOut = async () => {
      await vi.advanceTimersByTimeAsync(UNIQUE_CHECK_DEBOUNCE);
      fixture.detectChanges();
      return http.expectOne((request) => request.url === '/api/policies/check-unique');
    };
    const settle = async () => {
      await vi.runAllTimersAsync();
      fixture.detectChanges();
    };
    return { dialog, save, checkGoesOut, settle, store };
  };

  it('keeps Save off while the edited number is checked, without counting the policy itself', async () => {
    const { save, checkGoesOut, settle } = setup('1');
    expect(save()?.disabled).toBe(true);

    const check = await checkGoesOut();
    expect(save()?.disabled).toBe(true);
    expect(check.request.params.get('policyNo')).toBe('PL-2026-0001');
    expect(check.request.params.get('excludeId')).toBe('1');

    check.flush({ unique: true });
    await settle();
    expect(save()?.disabled).toBe(false);
  });

  it('saves an edit through the store as an update of that policy', async () => {
    const { save, checkGoesOut, settle, store } = setup('1');
    (await checkGoesOut()).flush({ unique: true });
    await settle();

    save()?.click();
    await settle();
    expect(store.add).not.toHaveBeenCalled();
    expect(store.update).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ policyNo: 'PL-2026-0001', status: PolicyStatus.Active }),
    );
  });

  it('says so when the account has no such policy', () => {
    const { dialog } = setup('99');
    expect(dialog()?.textContent).toContain('This account has no such policy.');
  });
});
