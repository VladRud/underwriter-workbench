export type GoalLevel = 'good' | 'warning' | 'critical';

export interface GoalZone {
  from: number;
  to: number;
  level: GoalLevel;
}

export interface Goal {
  id: string;
  title: string;
  kind: 'gauge' | 'progress';
  value: number;
  target: number;
  targetRange?: [number, number];
  zones?: GoalZone[];
}
