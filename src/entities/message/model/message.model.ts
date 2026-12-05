export enum MessageStatus {
  New = 'new',
  Responded = 'responded',
}

/** How a status is shown, as on the mockup (the badge and the filter). */
export const MESSAGE_STATUS_LABELS: Record<MessageStatus, string> = {
  [MessageStatus.New]: 'NEW',
  [MessageStatus.Responded]: 'Responded',
};

export interface Attachment {
  name: string;
  sizeKb: number;
}

export interface Reply {
  body: string;
  sentAt: string;
}

export interface Message {
  id: number;
  accountId: number;
  subject: string;
  from: string;
  sentAt: string;
  body: string;
  status: MessageStatus;
  attachments: Attachment[];
  replies: Reply[];
}
