export enum GoalLevel {
  Good = 'good',
  Warning = 'warning',
  Critical = 'critical',
}

export enum GoalKind {
  Gauge = 'gauge',
  Progress = 'progress',
}

export interface GoalZone {
  from: number;
  to: number;
  level: GoalLevel;
}

export interface Goal {
  id: string;
  title: string;
  kind: GoalKind;
  value: number;
  target: number;
  targetRange?: [number, number];
  zones?: GoalZone[];
}
