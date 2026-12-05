import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { PolicyStatus } from '@entities/policy';

import {
  policyFormValue,
  policySchema,
  toPolicyDraft,
  UNIQUE_CHECK_DEBOUNCE,
} from './policy.schema';

describe('policySchema', () => {
  // The number check's debounce runs on fake time.
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const setup = (changes: Partial<ReturnType<typeof policyFormValue>> = {}) => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const value = signal({
      ...policyFormValue(),
      policyNo: 'PL-2026-1234',
      lob: 'Property',
      status: PolicyStatus.Active,
      effective: '2026-01-01',
      expiration: '2027-01-01',
      premium: 1000,
      expiringPremium: 900,
      ...changes,
    });
    const policyForm = form(
      value,
      policySchema((policyNo) => ({ url: '/api/policies/check-unique', params: { policyNo } })),
      { injector: TestBed.inject(Injector) },
    );
    const http = TestBed.inject(HttpTestingController);
    /** Lets the debounce pass and the check request go out. */
    const checkGoesOut = async () => {
      await vi.advanceTimersByTimeAsync(UNIQUE_CHECK_DEBOUNCE);
      TestBed.tick();
      return http.expectOne((request) => request.url === '/api/policies/check-unique');
    };
    // Not whenStable: it waits on timers, and the timers here are fake.
    const settle = async () => {
      await vi.runAllTimersAsync();
      TestBed.tick();
    };
    return { value, policyForm, checkGoesOut, settle };
  };

  const kinds = (errors: { kind: string }[]) => errors.map((error) => error.kind);

  it('checks the number format before asking the server', () => {
    const { policyForm } = setup({ policyNo: 'PL-26-1' });
    expect(kinds(policyForm.policyNo().errors())).toEqual(['pattern']);
  });

  it('marks a number the server says is taken, after the debounce', async () => {
    const { policyForm, checkGoesOut, settle } = setup();
    expect(policyForm.policyNo().pending()).toBe(true);
    (await checkGoesOut()).flush({ unique: false });
    await settle();
    expect(kinds(policyForm.policyNo().errors())).toEqual(['notUnique']);
  });

  it('lets the number through when the check itself fails', async () => {
    const { policyForm, checkGoesOut, settle } = setup();
    (await checkGoesOut()).error(new ProgressEvent('error'));
    await settle();
    expect(policyForm.policyNo().errors()).toEqual([]);
    expect(policyForm.policyNo().pending()).toBe(false);
  });

  it('needs dates unless the policy is pending, and the expiration after the effective date', () => {
    const { value, policyForm } = setup({ effective: '', expiration: '' });
    expect(kinds(policyForm.effective().errors())).toEqual(['required']);

    value.update((v) => ({ ...v, status: PolicyStatus.Pending }));
    expect(policyForm.effective().errors()).toEqual([]);

    value.update((v) => ({ ...v, effective: '2026-05-01', expiration: '2026-04-01' }));
    expect(kinds(policyForm.expiration().errors())).toEqual(['dateOrder']);
  });

  it('keeps money between 0 and 100M and the loss ratio within 0–200', () => {
    const { value, policyForm } = setup({ premium: -1, lossRatio: 250 });
    expect(kinds(policyForm.premium().errors())).toEqual(['min']);
    expect(kinds(policyForm.lossRatio().errors())).toEqual(['max']);

    value.update((v) => ({ ...v, premium: null }));
    expect(kinds(policyForm.premium().errors())).toEqual(['required']);
  });

  it('saves the number trimmed, empty dates as null and empty money as 0', () => {
    const draft = toPolicyDraft({
      ...policyFormValue(),
      policyNo: ' PL-2026-1234 ',
      lob: 'Property',
      status: PolicyStatus.Pending,
      premium: 1000,
      expiringPremium: null,
      renewalTech: null,
    });
    expect(draft).toMatchObject({
      policyNo: 'PL-2026-1234',
      effective: null,
      expiration: null,
      premium: 1000,
      expiringPremium: 0,
      renewalTech: 0,
      lossRatio: null,
    });
  });
});
