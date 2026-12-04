export type MessageStatus = 'new' | 'responded';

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
