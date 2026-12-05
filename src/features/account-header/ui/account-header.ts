import { Component, inject } from '@angular/core';
import { AccountStore } from '@entities/account';
import { PATHS } from '@shared/config';
import { initials } from '@shared/lib';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmBreadcrumbImports } from '@spartan-ng/helm/breadcrumb';

/** The breadcrumb, logo, name, address and the people on the account. */
@Component({
  selector: 'app-account-header',
  imports: [HlmAvatarImports, HlmBreadcrumbImports],
  templateUrl: './account-header.html',
  host: { class: 'flex flex-col gap-6' },
})
export class AccountHeader {
  protected readonly account = inject(AccountStore).account;
  protected readonly dashboard = ['/', PATHS.dashboard];
  protected readonly initials = initials;
}
