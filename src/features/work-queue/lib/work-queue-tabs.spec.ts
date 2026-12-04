import { type Task, TaskStatus, TaskType } from '@entities/task';

import { countFor, tasksFor, toWorkQueueTab, WorkQueueTab } from './work-queue-tabs';

const task = (id: number, status: TaskStatus, type = TaskType.Email) =>
  ({ id, status, type }) as Task;
const tasks = [
  task(1, TaskStatus.New, TaskType.UnderwriterReferral),
  task(2, TaskStatus.PendingReview, TaskType.UnderwriterReferral),
  task(3, TaskStatus.PendingReview),
  task(4, TaskStatus.Completed),
];

describe('work-queue tabs', () => {
  it('reads the tab from the URL and falls back to Assigned', () => {
    expect(toWorkQueueTab('pending')).toBe(WorkQueueTab.PendingReview);
    expect(toWorkQueueTab('junk')).toBe(WorkQueueTab.Assigned);
    expect(toWorkQueueTab(undefined)).toBe(WorkQueueTab.Assigned);
  });

  it('lists every item under Assigned but counts only the open ones', () => {
    expect(tasksFor(WorkQueueTab.Assigned, tasks)).toHaveLength(4);
    expect(countFor(WorkQueueTab.Assigned, tasks)).toBe(3);
  });

  it('filters Pending Review by status and Referrals by type', () => {
    expect(tasksFor(WorkQueueTab.PendingReview, tasks).map((t) => t.id)).toEqual([2, 3]);
    expect(tasksFor(WorkQueueTab.Referrals, tasks).map((t) => t.id)).toEqual([1, 2]);
    expect(countFor(WorkQueueTab.Referrals, tasks)).toBe(2);
  });
});
