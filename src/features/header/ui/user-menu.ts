import { Component, inject } from '@angular/core';
import { AuthStore, Role } from '@entities/session';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';

/** Avatar menu with the demo role switch. */
@Component({
  selector: 'app-user-menu',
  imports: [HlmAvatarImports, HlmButtonImports, HlmDropdownMenuImports],
  templateUrl: './user-menu.html',
})
export class UserMenu {
  protected readonly auth = inject(AuthStore);
  protected readonly fullName = `${this.auth.user.firstName} ${this.auth.user.lastName}`;
  protected readonly roles = [
    { value: Role.Underwriter, label: 'Underwriter' },
    { value: Role.Viewer, label: 'Viewer' },
  ];
}
