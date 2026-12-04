import { type Task, TaskStatus, TaskType } from '@entities/task';

/** Values are what `?wq=` holds. */
export enum WorkQueueTab {
  Assigned = 'assigned',
  PendingReview = 'pending',
  Referrals = 'referrals',
}

export const WORK_QUEUE_TABS = [
  { id: WorkQueueTab.Assigned, label: 'Assigned to me' },
  { id: WorkQueueTab.PendingReview, label: 'Pending Review' },
  { id: WorkQueueTab.Referrals, label: 'Referrals' },
] as const;

/** Anything that is not a known tab falls back to Assigned. */
export function toWorkQueueTab(value: string | undefined): WorkQueueTab {
  return Object.values(WorkQueueTab).find((tab) => tab === value) ?? WorkQueueTab.Assigned;
}

/** Assigned lists every item; the other tabs filter. */
export function tasksFor(tab: WorkQueueTab, tasks: readonly Task[]): Task[] {
  switch (tab) {
    case WorkQueueTab.Assigned:
      return [...tasks];
    case WorkQueueTab.PendingReview:
      return tasks.filter((task) => task.status === TaskStatus.PendingReview);
    case WorkQueueTab.Referrals:
      return tasks.filter((task) => task.type === TaskType.UnderwriterReferral);
  }
}

/** Assigned counts only open items, the same number as the header. */
export function countFor(tab: WorkQueueTab, tasks: readonly Task[]): number {
  return tab === WorkQueueTab.Assigned
    ? tasks.filter((task) => task.status !== TaskStatus.Completed).length
    : tasksFor(tab, tasks).length;
}
