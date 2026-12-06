import { Tone } from '@shared/ui/tone';

/** Loss ratio against the account's own target: 5+ points under it is good, up to it is a warning, over it is critical. */
export function lossRatioTone(lossRatio: number, target: number): Tone {
  if (lossRatio > target) return Tone.Danger;
  return lossRatio <= target - 5 ? Tone.Success : Tone.Warning;
}

export enum WinnabilityLevel {
  VeryStrong = 'Very Strong',
  Strong = 'Strong',
  Medium = 'Medium',
  Weak = 'Weak',
}

/** Lowest score of each level, strongest first; the number of dots follows the level. */
const LEVELS = [
  { min: 80, level: WinnabilityLevel.VeryStrong, dots: 4 },
  { min: 65, level: WinnabilityLevel.Strong, dots: 3 },
  { min: 50, level: WinnabilityLevel.Medium, dots: 2 },
  { min: -Infinity, level: WinnabilityLevel.Weak, dots: 1 },
] as const;

/** A 0–100 winnability score as a level and 1–4 dots. */
export function winnability(score: number): { level: WinnabilityLevel; dots: number } {
  const { level, dots } = LEVELS.find((band) => score >= band.min) ?? LEVELS[3];
  return { level, dots };
}
