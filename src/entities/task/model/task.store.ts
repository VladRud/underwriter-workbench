import { computed, inject, Injectable } from '@angular/core';
import { OptimisticService } from '@shared/lib';

import { TaskApi } from '../api/task.api';
import { TaskStatus } from './task.model';

/**
 * The user's tasks, one list for the whole app (root): the header shows the open count on every page,
 * and the work-queue table filters the same list, so a change to a task shows in both.
 */
@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly api = inject(TaskApi);
  readonly tasks = this.api.list();
  /** This list's writes and which tasks are being saved. */
  private readonly writes = new OptimisticService(this.tasks);

  /** `null` until the first load succeeds, so the header never shows a fake 0. */
  readonly openTasks = computed(() =>
    this.tasks.status() === 'loading' || !this.tasks.hasValue()
      ? null
      : this.tasks.value().filter((task) => task.status !== TaskStatus.Completed).length,
  );

  /** Whether the task is being saved: its row shows a loader. */
  isPending(id: number): boolean {
    return this.writes.isPending(id);
  }

  /** Shows it completed at once (the open count drops with it); takes it back if the server refuses. */
  complete(id: number): Promise<boolean> {
    const changes = { status: TaskStatus.Completed };
    return this.writes.patch(id, changes, this.api.update(id, changes));
  }
}
