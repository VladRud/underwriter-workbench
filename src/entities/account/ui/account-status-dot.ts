import { Component, input } from '@angular/core';
import { StatusDot } from '@shared/ui/status-dot';
import { Tone } from '@shared/ui/tone';

import { AccountStatus } from '../model/account.model';

const TONE: Record<AccountStatus, Tone> = {
  [AccountStatus.Active]: Tone.Success,
  [AccountStatus.UnderReview]: Tone.Brand,
  [AccountStatus.Pending]: Tone.Warning,
};

/** An account status as a coloured dot and its name. */
@Component({
  selector: 'app-account-status-dot',
  imports: [StatusDot],
  templateUrl: './account-status-dot.html',
})
export class AccountStatusDot {
  readonly status = input.required<AccountStatus>();
  protected readonly tone = TONE;
}
