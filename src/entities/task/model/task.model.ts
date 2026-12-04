export type TaskType = 'Underwriter Referral' | 'Loss Control Request' | 'Email';
export type TaskStatus = 'New' | 'Pending Review' | 'Completed';

/** A work-queue item. The whole queue belongs to the current user. */
export interface Task {
  id: number;
  originator: string;
  accountId: number;
  accountName: string;
  lob: string;
  type: TaskType;
  status: TaskStatus;
  createdAt: string;
}
