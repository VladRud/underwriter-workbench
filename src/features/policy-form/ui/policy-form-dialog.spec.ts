import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LookupsStore } from '@entities/lookups';
import { PolicyStore } from '@entities/policy';
import { aPolicy } from '@entities/policy/testing';

import { UNIQUE_CHECK_DEBOUNCE } from '../model/policy.schema';
import { PolicyFormDialog } from './policy-form-dialog';

describe('PolicyFormDialog', () => {
  const setup = async (policyId: string) => {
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
    // Not whenStable: the pending number check keeps the app busy on purpose.
    fixture.detectChanges();
    await Promise.resolve();
    fixture.detectChanges();
    // The dialog renders in the overlay container, outside the fixture.
    const dialog = () => document.querySelector<HTMLElement>('[role=dialog]');
    const http = TestBed.inject(HttpTestingController);
    return { fixture, dialog, http };
  };
  const afterDebounce = () =>
    new Promise((resolve) => setTimeout(resolve, UNIQUE_CHECK_DEBOUNCE + 50));

  it("checks an edited policy's number without counting the policy itself", async () => {
    const { fixture, http } = await setup('1');
    await afterDebounce();
    fixture.detectChanges();
    const check = http.expectOne((request) => request.url === '/api/policies/check-unique');
    expect(check.request.params.get('policyNo')).toBe('PL-2026-0001');
    expect(check.request.params.get('excludeId')).toBe('1');
  });

  it('keeps Save off while the number is being checked', async () => {
    const { fixture, dialog } = await setup('1');
    const save = () => dialog()?.querySelector<HTMLButtonElement>('button[type=submit]');
    expect(save()?.disabled).toBe(true);
    await afterDebounce();
    fixture.detectChanges();
    expect(save()?.disabled).toBe(true);
  });

  it('says so when the account has no such policy', async () => {
    const { dialog } = await setup('99');
    expect(dialog()?.textContent).toContain('This account has no such policy.');
  });
});
