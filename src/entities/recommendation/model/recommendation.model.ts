export enum RecommendationStatus {
  Open = 'open',
  Applied = 'applied',
}

export interface Recommendation {
  id: number;
  accountId: number;
  title: string;
  rationale: string;
  status: RecommendationStatus;
}
