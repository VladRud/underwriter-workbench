export enum NewsSeverity {
  High = 'high',
  Medium = 'medium',
  Info = 'info',
}

export interface NewsItem {
  id: number;
  title: string;
  source: string;
  publishedAt: string;
  severity: NewsSeverity;
}
