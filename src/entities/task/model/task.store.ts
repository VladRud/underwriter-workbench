import { computed, inject, Injectable } from '@angular/core';

import { TaskApi } from '../api/task.api';
import { TaskStatus } from './task.model';

/**
 * The user's tasks, one list for the whole app (root): the header shows the open count on every page,
 * and the work-queue table filters the same list, so a change to a task shows in both.
 */
@Injectable({ providedIn: 'root' })
export class TaskStore {
  readonly tasks = inject(TaskApi).list();

  /** `null` until the first load succeeds, so the header never shows a fake 0. */
  readonly openTasks = computed(() =>
    this.tasks.status() === 'loading' || !this.tasks.hasValue()
      ? null
      : this.tasks.value().filter((task) => task.status !== TaskStatus.Completed).length,
  );
}
