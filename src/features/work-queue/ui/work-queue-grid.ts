import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TaskStatusDot } from '@entities/task';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsisVertical } from '@ng-icons/lucide';
import { PATHS } from '@shared/config';
import { initials } from '@shared/lib';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { WorkQueueTableStore } from '../model/work-queue-table.store';

/** The queue's rows: originator, client and line, type, status, date and the row menu. */
@Component({
  selector: 'app-work-queue-grid',
  imports: [
    DatePipe,
    RouterLink,
    NgIcon,
    TaskStatusDot,
    HlmAvatarImports,
    HlmButtonImports,
    HlmCardImports,
    HlmDropdownMenuImports,
    HlmTableImports,
  ],
  providers: [provideIcons({ lucideEllipsisVertical })],
  templateUrl: './work-queue-grid.html',
})
export class WorkQueueGrid {
  protected readonly store = inject(WorkQueueTableStore);
  protected readonly accountsPath = PATHS.accounts;
  protected readonly initials = initials;
}
