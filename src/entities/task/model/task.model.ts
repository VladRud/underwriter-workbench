export enum TaskType {
  UnderwriterReferral = 'Underwriter Referral',
  LossControlRequest = 'Loss Control Request',
  Email = 'Email',
}

export enum TaskStatus {
  New = 'New',
  PendingReview = 'Pending Review',
  Completed = 'Completed',
}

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
