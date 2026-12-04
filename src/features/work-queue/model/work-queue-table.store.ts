import { computed, inject, Injectable } from '@angular/core';
import { type Task, TaskStatus, TaskStore, TaskType } from '@entities/task';
import { oneOf, syncWithUrl, TableState } from '@shared/lib';

/** Which tasks the queue shows; the values are what `?wq-filter=` holds. */
export enum WorkQueueFilter {
  Assigned = 'assigned',
  PendingReview = 'pending',
  Referrals = 'referrals',
}

const LABELS: Record<WorkQueueFilter, string> = {
  [WorkQueueFilter.Assigned]: 'Assigned to me',
  [WorkQueueFilter.PendingReview]: 'Pending Review',
  [WorkQueueFilter.Referrals]: 'Referrals',
};

/**
 * The work-queue table on the dashboard. All of the user's tasks come at once from `TaskStore`;
 * the chosen filter (kept in `?wq-filter=`) picks which of them the table shows.
 */
@Injectable()
export class WorkQueueTableStore extends TableState<{ filter: WorkQueueFilter }, never> {
  private readonly taskStore = inject(TaskStore);

  /** The tasks request, for the block's loading and error states. */
  readonly resource = this.taskStore.tasks;

  /** The tasks of each filter, picked once. */
  private readonly groups = computed((): Record<WorkQueueFilter, Task[]> => {
    const tasks = this.resource.hasValue() ? this.resource.value() : [];
    return {
      [WorkQueueFilter.Assigned]: tasks,
      [WorkQueueFilter.PendingReview]: tasks.filter(
        (task) => task.status === TaskStatus.PendingReview,
      ),
      [WorkQueueFilter.Referrals]: tasks.filter(
        (task) => task.type === TaskType.UnderwriterReferral,
      ),
    };
  });

  /**
   * How many tasks each filter has; `null` until the tasks load, never a fake 0.
   * Assigned lists every task but counts the open ones: the same number as in the header.
   */
  private readonly counts = computed((): Record<WorkQueueFilter, number> | null => {
    const open = this.taskStore.openTasks();
    if (open === null) return null;
    const groups = this.groups();
    return {
      [WorkQueueFilter.Assigned]: open,
      [WorkQueueFilter.PendingReview]: groups[WorkQueueFilter.PendingReview].length,
      [WorkQueueFilter.Referrals]: groups[WorkQueueFilter.Referrals].length,
    };
  });

  /** The tasks under the chosen filter: the table's rows. */
  readonly filteredTasks = computed(() => this.groups()[this.state().filter]);

  /** The filter pills: label and count for each filter. */
  readonly filterOptions = computed(() =>
    Object.values(WorkQueueFilter).map((filter) => ({
      filter,
      label: LABELS[filter],
      count: this.counts()?.[filter] ?? null,
    })),
  );

  constructor() {
    super({ filter: WorkQueueFilter.Assigned });
    syncWithUrl(this.state, (value) => this.patch(value), 'wq', {
      filter: oneOf(WorkQueueFilter, WorkQueueFilter.Assigned),
    });
  }

  protected rowCount(): number {
    return this.filteredTasks().length;
  }
}
