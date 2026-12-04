import { type Goal, GoalKind, GoalLevel } from '@entities/goal';

import { gaugeStatus } from './goal-view';

const zones = [
  { from: 0, to: 50, level: GoalLevel.Good },
  { from: 50, to: 60, level: GoalLevel.Warning },
  { from: 60, to: 100, level: GoalLevel.Critical },
];
const lossRatio: Goal = {
  id: 'lr',
  title: 'LR',
  kind: GoalKind.Gauge,
  value: 48.2,
  target: 55,
  zones,
};

describe('gaugeStatus', () => {
  it('describes a single target as the signed distance to it plus the zone level', () => {
    expect(gaugeStatus(lossRatio)).toBe('−6.8% (good)');
    expect(gaugeStatus({ ...lossRatio, value: 62 })).toBe('+7.0% (critical)');
  });

  it('says "On target" inside a target range', () => {
    const retention: Goal = { ...lossRatio, value: 88, target: 87.5, targetRange: [85, 90] };
    expect(gaugeStatus(retention)).toBe('On target');
  });
});
