import { Component, input } from '@angular/core';
import { StatusDot, Tone } from '@shared/ui';

import { PolicyStatus } from '../model/policy.model';

const TONE: Record<PolicyStatus, Tone> = {
  [PolicyStatus.Active]: Tone.Success,
  [PolicyStatus.Pending]: Tone.Warning,
  [PolicyStatus.Expired]: Tone.Danger,
};

/** A policy status as a coloured dot and its name. */
@Component({
  selector: 'app-policy-status-dot',
  imports: [StatusDot],
  templateUrl: './policy-status-dot.html',
})
export class PolicyStatusDot {
  readonly status = input.required<PolicyStatus>();
  protected readonly tone = TONE;
}
