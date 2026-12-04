export type NewsSeverity = 'high' | 'medium' | 'info';

export interface NewsItem {
  id: number;
  title: string;
  source: string;
  publishedAt: string;
  severity: NewsSeverity;
}
