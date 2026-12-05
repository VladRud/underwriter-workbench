import { DatePipe } from '@angular/common';
import {
  afterNextRender,
  Component,
  type ElementRef,
  inject,
  Injector,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStore } from '@entities/session';
import { TaskStatus, TaskStatusDot, TaskStore } from '@entities/task';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsisVertical } from '@ng-icons/lucide';
import { PATHS } from '@shared/config';
import { initials } from '@shared/lib';
import { Pill } from '@shared/ui';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { WorkQueueTableStore } from '../model/work-queue-table.store';

/** The queue's rows: originator, client and line, type, status, date and the row menu (Open account, Mark as completed). */
@Component({
  selector: 'app-work-queue-grid',
  imports: [
    Pill,
    DatePipe,
    RouterLink,
    NgIcon,
    TaskStatusDot,
    HlmAvatarImports,
    HlmDropdownMenuImports,
    HlmSpinnerImports,
    HlmTableImports,
  ],
  providers: [provideIcons({ lucideEllipsisVertical })],
  templateUrl: './work-queue-grid.html',
})
export class WorkQueueGrid {
  protected readonly store = inject(WorkQueueTableStore);
  protected readonly taskStore = inject(TaskStore);
  protected readonly canEdit = inject(AuthStore).canEdit;
  protected readonly Completed = TaskStatus.Completed;
  protected readonly accountsPath = PATHS.accounts;
  protected readonly initials = initials;

  private readonly injector = inject(Injector);
  private readonly actions = viewChildren<ElementRef<HTMLElement>>('actions');

  /** Under Pending Review a completed task leaves the list with its ⋮: focus then goes to the first row's ⋮. */
  protected complete(id: number): void {
    void this.taskStore.complete(id);
    afterNextRender(
      () => {
        if (document.activeElement === document.body) this.actions()[0]?.nativeElement.focus();
      },
      { injector: this.injector },
    );
  }
}
