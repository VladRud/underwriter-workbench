import { Component, input } from '@angular/core';

// shortcut: phase 4 replaces this stub with the resolver and the real account page.
@Component({
  selector: 'app-account-page',
  templateUrl: './account.page.html',
})
export class AccountPage {
  readonly id = input.required<string>();
}
