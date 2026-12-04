import { type Goal, GoalLevel } from '@entities/goal';
import { type GaugeZone, Tone } from '@shared/ui';

const TONE: Record<GoalLevel, Tone> = {
  [GoalLevel.Good]: Tone.Success,
  [GoalLevel.Warning]: Tone.Warning,
  [GoalLevel.Critical]: Tone.Danger,
};

const LEVEL_LABEL: Record<GoalLevel, string> = {
  [GoalLevel.Good]: 'good',
  [GoalLevel.Warning]: 'warning',
  [GoalLevel.Critical]: 'critical',
};

export function gaugeZones(goal: Goal): GaugeZone[] {
  return (goal.zones ?? []).map(({ from, to, level }) => ({ from, to, tone: TONE[level] }));
}

/** "55%" or "85–90%". */
function targetText(goal: Goal): string {
  const range = goal.targetRange;
  return range ? `${range[0]}–${range[1]}%` : `${goal.target}%`;
}

/** The label over the target marker, as on the mockup: "TG:55%". */
export function targetLabel(goal: Goal): string {
  return `TG:${targetText(goal)}`;
}

/** Under the gauge, as on the mockup: "−6.8% (good)" off target, "On target" inside the target range. */
export function gaugeStatus(goal: Goal): string {
  const { value, target, targetRange } = goal;
  const inRange = targetRange && value >= targetRange[0] && value <= targetRange[1];
  if (inRange) return 'On target';
  const delta = `${value > target ? '+' : value < target ? '−' : ''}${Math.abs(value - target).toFixed(1)}%`;
  const level = goal.zones?.find((zone) => value >= zone.from && value <= zone.to)?.level;
  return level ? `${delta} (${LEVEL_LABEL[level]})` : delta;
}

/** The whole gauge in words, for screen readers: "48.2%, target 55%, −6.8% (good)". */
export function gaugeCaption(goal: Goal): string {
  return `${goal.value}%, target ${targetText(goal)}, ${gaugeStatus(goal)}`;
}
