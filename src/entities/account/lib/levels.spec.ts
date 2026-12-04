import { Tone } from '@shared/ui';

import { lossRatioTone, winnability, WinnabilityLevel } from './levels';

describe('lossRatioTone', () => {
  it('rates the loss ratio against the account target, as on the mockup', () => {
    expect(lossRatioTone(32, 45)).toBe(Tone.Success);
    expect(lossRatioTone(40, 45)).toBe(Tone.Success);
    expect(lossRatioTone(38, 40)).toBe(Tone.Warning);
    expect(lossRatioTone(40, 40)).toBe(Tone.Warning);
    expect(lossRatioTone(67, 50)).toBe(Tone.Danger);
  });
});

describe('winnability', () => {
  it('turns the score into a level and dots at the band edges', () => {
    expect(winnability(88)).toEqual({ level: WinnabilityLevel.VeryStrong, dots: 4 });
    expect(winnability(80)).toEqual({ level: WinnabilityLevel.VeryStrong, dots: 4 });
    expect(winnability(79)).toEqual({ level: WinnabilityLevel.Strong, dots: 3 });
    expect(winnability(52)).toEqual({ level: WinnabilityLevel.Medium, dots: 2 });
    expect(winnability(49)).toEqual({ level: WinnabilityLevel.Weak, dots: 1 });
  });
});
