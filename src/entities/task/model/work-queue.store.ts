import { computed, inject, Injectable } from '@angular/core';

import { TaskApi } from '../api/task.api';
import { TaskStatus } from './task.model';

/** Root: the header shows the open-task count on every page. */
@Injectable({ providedIn: 'root' })
export class WorkQueueStore {
  readonly tasks = inject(TaskApi).list();

  /** `null` until the first load succeeds, so the header never shows a fake 0. */
  readonly openTasks = computed(() =>
    this.tasks.status() === 'loading' || !this.tasks.hasValue()
      ? null
      : this.tasks.value().filter((task) => task.status !== TaskStatus.Completed).length,
  );
}
