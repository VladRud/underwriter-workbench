import type { HttpResourceRequest } from '@angular/common/http';
import {
  max,
  min,
  pattern,
  required,
  schema,
  validate,
  validateHttp,
} from '@angular/forms/signals';
import { type Policy, type PolicyDraft, type PolicyNoCheck, PolicyStatus } from '@entities/policy';

/** The form's value: what the inputs hold. Empty number inputs are `null`, empty dates and selects `''`. */
export interface PolicyFormValue {
  policyNo: string;
  lob: string;
  status: PolicyStatus | '';
  effective: string;
  expiration: string;
  premium: number | null;
  expiringPremium: number | null;
  expiringTech: number | null;
  renewalToTech: number | null;
  renewalTech: number | null;
  lossRatio: number | null;
}

/** Spaces around the number are allowed: it is checked and saved trimmed. */
export const POLICY_NO_PATTERN = /^\s*PL-\d{4}-\d{4,8}\s*$/;
const MAX_MONEY = 100_000_000;
/** How long typing must stop before the policy number is checked on the server. */
export const UNIQUE_CHECK_DEBOUNCE = 400;

/** An empty form, or the policy to edit. */
export function policyFormValue(policy?: Policy): PolicyFormValue {
  return {
    policyNo: policy?.policyNo ?? '',
    lob: policy?.lob ?? '',
    status: policy?.status ?? '',
    effective: policy?.effective ?? '',
    expiration: policy?.expiration ?? '',
    premium: policy?.premium ?? null,
    expiringPremium: policy?.expiringPremium ?? null,
    expiringTech: policy?.expiringTech ?? 0,
    renewalToTech: policy?.renewalToTech ?? 0,
    renewalTech: policy?.renewalTech ?? 0,
    lossRatio: policy?.lossRatio ?? null,
  };
}

/** The policy to save, from a valid form: the number trimmed, empty dates as `null`. */
export function toPolicyDraft(value: PolicyFormValue): PolicyDraft {
  return {
    policyNo: value.policyNo.trim(),
    lob: value.lob,
    status: value.status as PolicyStatus,
    effective: value.effective || null,
    expiration: value.expiration || null,
    premium: value.premium ?? 0,
    expiringPremium: value.expiringPremium ?? 0,
    expiringTech: value.expiringTech ?? 0,
    renewalToTech: value.renewalToTech ?? 0,
    renewalTech: value.renewalTech ?? 0,
    lossRatio: value.lossRatio,
  };
}

/**
 * The policy form's rules (see docs/FEATURES.md, policy-form).
 * @param uniqueCheck builds the uniqueness request for a policy number (`PolicyApi.checkUniqueRequest`, bound to the edited id)
 */
export function policySchema(uniqueCheck: (policyNo: string) => HttpResourceRequest) {
  return schema<PolicyFormValue>((path) => {
    required(path.policyNo, { message: 'Enter the policy number.' });
    pattern(path.policyNo, POLICY_NO_PATTERN, {
      message: 'Use the format PL-YYYY-NNNN (4 to 8 digits at the end).',
    });
    // Runs only once the number passes the rules above; a failed check (network) lets the number through,
    // the server still refuses a taken one.
    validateHttp(path.policyNo, {
      request: ({ value }) => uniqueCheck(value().trim()),
      debounce: UNIQUE_CHECK_DEBOUNCE,
      onSuccess: (result: PolicyNoCheck) =>
        result.unique
          ? null
          : { kind: 'notUnique', message: 'This policy number is already in use.' },
      onError: () => null,
    });

    required(path.lob, { message: 'Choose the line.' });
    required(path.status, { message: 'Choose the status.' });

    // A pending policy may have no dates yet.
    required(path.effective, {
      message: 'Enter the effective date.',
      when: ({ valueOf }) => valueOf(path.status) !== PolicyStatus.Pending,
    });
    required(path.expiration, {
      message: 'Enter the expiration date.',
      when: ({ valueOf }) => valueOf(path.status) !== PolicyStatus.Pending,
    });
    validate(path.expiration, ({ value, valueOf }) => {
      const effective = valueOf(path.effective);
      return value() && effective && value() <= effective
        ? { kind: 'dateOrder', message: 'The expiration date must be after the effective date.' }
        : null;
    });

    for (const money of [path.premium, path.expiringPremium]) {
      required(money, { message: 'Enter an amount.' });
      min(money, 0, { message: "The amount can't be negative." });
      max(money, MAX_MONEY, { message: 'The amount must be at most $100M.' });
    }
    for (const money of [path.expiringTech, path.renewalToTech, path.renewalTech]) {
      required(money, { message: 'Enter an amount (0 for none).' });
      min(money, 0, { message: "The amount can't be negative." });
    }
    min(path.lossRatio, 0, { message: 'The loss ratio is 0 to 200%.' });
    max(path.lossRatio, 200, { message: 'The loss ratio is 0 to 200%.' });
  });
}
