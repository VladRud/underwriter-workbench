import { computed, Injectable, signal } from '@angular/core';

import { Role } from './session.model';

/** The mock signed-in user. The role is a demo switch; a reload resets it to underwriter. */
@Injectable({ providedIn: 'root' })
export class AuthStore {
  readonly user = { firstName: 'Arthur', lastName: 'Reed' } as const;
  readonly initials = `${this.user.firstName[0]}${this.user.lastName[0]}`;

  readonly role = signal(Role.Underwriter);
  readonly canEdit = computed(() => this.role() === Role.Underwriter);

  switchRole(role: Role): void {
    this.role.set(role);
  }
}
