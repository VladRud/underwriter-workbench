import { Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';

import { accountSchema, EMPTY_ACCOUNT, today, toNewAccount } from './account.schema';

describe('accountSchema', () => {
  const setup = () => {
    const value = signal({
      ...EMPTY_ACCOUNT,
      name: 'Acme',
      segment: 'Mid-Market',
      primaryLob: 'Property',
      broker: 'Aon Risk',
      renewalDate: '2999-01-01',
      premium: 1000,
    });
    const accountForm = form(value, accountSchema, { injector: TestBed.inject(Injector) });
    return { value, accountForm };
  };
  const kinds = (errors: { kind: string }[]) => errors.map((error) => error.kind);

  it('takes a valid account and trims its name', () => {
    const { value, accountForm } = setup();
    expect(accountForm().valid()).toBe(true);
    value.update((v) => ({ ...v, name: '  Acme  ' }));
    expect(toNewAccount(value()).name).toBe('Acme');
  });

  it('counts the name without the spaces around it', () => {
    const { value, accountForm } = setup();
    value.update((v) => ({ ...v, name: '   ' }));
    expect(kinds(accountForm.name().errors())).toEqual(['minLength']);
    value.update((v) => ({ ...v, name: 'x'.repeat(121) }));
    expect(kinds(accountForm.name().errors())).toEqual(['maxLength']);
  });

  it('wants the renewal date after today', () => {
    const { value, accountForm } = setup();
    value.update((v) => ({ ...v, renewalDate: today() }));
    expect(kinds(accountForm.renewalDate().errors())).toEqual(['notFuture']);
  });

  it('writes today as the date input does', () => {
    expect(today(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
