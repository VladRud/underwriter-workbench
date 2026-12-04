import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TaskStatus, WorkQueueStore } from '@entities/task';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsisVertical } from '@ng-icons/lucide';
import { PATHS } from '@shared/config';
import { initials, queryParamState } from '@shared/lib';
import { BlockState, StatusDot, Tone } from '@shared/ui';
import { BrnTabsImports } from '@spartan-ng/brain/tabs';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmTableImports } from '@spartan-ng/helm/table';

import {
  countFor,
  tasksFor,
  toWorkQueueTab,
  WORK_QUEUE_TABS,
  WorkQueueTab,
} from '../lib/work-queue-tabs';

/** The user's tasks in three tabs. */
@Component({
  selector: 'app-work-queue',
  imports: [
    DatePipe,
    RouterLink,
    NgIcon,
    BrnTabsImports,
    BlockState,
    StatusDot,
    HlmAvatarImports,
    HlmButtonImports,
    HlmCardImports,
    HlmDropdownMenuImports,
    HlmTableImports,
  ],
  providers: [provideIcons({ lucideEllipsisVertical })],
  templateUrl: './work-queue.html',
})
export class WorkQueue {
  // The active tab lives in `?wq=`, so it survives a reload and can be linked to.
  private readonly tabState = queryParamState('wq', toWorkQueueTab, WorkQueueTab.Assigned);
  protected readonly tab = this.tabState.value;

  protected readonly store = inject(WorkQueueStore);
  private readonly all = computed(() =>
    this.store.tasks.hasValue() ? this.store.tasks.value() : [],
  );

  /** Counts appear only once the list has loaded, never as a fake 0. */
  protected readonly tabs = computed(() =>
    WORK_QUEUE_TABS.map((tab) => ({
      ...tab,
      count: this.store.openTasks() === null ? null : countFor(tab.id, this.all()),
    })),
  );
  protected readonly tasks = computed(() => tasksFor(this.tab(), this.all()));

  protected readonly statusTone: Record<TaskStatus, Tone> = {
    [TaskStatus.New]: Tone.Info,
    [TaskStatus.PendingReview]: Tone.Warning,
    [TaskStatus.Completed]: Tone.Success,
  };
  protected readonly accountsPath = PATHS.accounts;
  protected readonly initials = initials;

  protected select(tab: string): void {
    this.tabState.set(toWorkQueueTab(tab));
  }
}
