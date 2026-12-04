export type RecommendationStatus = 'open' | 'applied';

export interface Recommendation {
  id: number;
  accountId: number;
  title: string;
  rationale: string;
  status: RecommendationStatus;
}
