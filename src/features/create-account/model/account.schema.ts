import { maxLength, min, required, schema, validate } from '@angular/forms/signals';
import type { NewAccount } from '@entities/account';

/** The form's value: what the inputs hold. An empty number input is `null`, an empty date or select `''`. */
export interface AccountFormValue {
  name: string;
  segment: string;
  primaryLob: string;
  broker: string;
  renewalDate: string;
  premium: number | null;
}

export const EMPTY_ACCOUNT: AccountFormValue = {
  name: '',
  segment: '',
  primaryLob: '',
  broker: '',
  renewalDate: '',
  premium: null,
};

/** Today as the date input writes it (`yyyy-mm-dd`, local time). */
export function today(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** The account to create, from a valid form. */
export function toNewAccount(value: AccountFormValue): NewAccount {
  return { ...value, name: value.name.trim(), premium: value.premium ?? 0 };
}

/** The create-account form's rules (see docs/FEATURES.md, create-account). */
export const accountSchema = schema<AccountFormValue>((path) => {
  required(path.name, { message: 'Enter the account name.' });
  // Counted without the spaces around it, as it is saved.
  validate(path.name, ({ value }) =>
    value() && value().trim().length < 2
      ? { kind: 'minLength', message: 'The name needs at least 2 characters.' }
      : null,
  );
  maxLength(path.name, 120, { message: 'The name can have at most 120 characters.' });
  required(path.segment, { message: 'Choose the segment.' });
  required(path.primaryLob, { message: 'Choose the line.' });
  required(path.broker, { message: 'Choose the broker.' });
  required(path.renewalDate, { message: 'Enter the renewal date.' });
  validate(path.renewalDate, ({ value }) =>
    value() && value() <= today()
      ? { kind: 'notFuture', message: 'The renewal date must be in the future.' }
      : null,
  );
  required(path.premium, { message: 'Enter the premium.' });
  min(path.premium, 0, { message: "The premium can't be negative." });
});
