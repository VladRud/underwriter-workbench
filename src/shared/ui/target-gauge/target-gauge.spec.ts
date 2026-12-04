import { TestBed } from '@angular/core/testing';

import { Tone } from '../tone';
import { TargetGauge } from './target-gauge';

describe('TargetGauge', () => {
  /** A scale from 60 to 100, like the retention goal. */
  const render = (value: number) => {
    const fixture = TestBed.createComponent(TargetGauge);
    fixture.componentRef.setInput('value', value);
    fixture.componentRef.setInput('target', 80);
    fixture.componentRef.setInput('zones', [
      { from: 60, to: 70, tone: Tone.Danger },
      { from: 70, to: 100, tone: Tone.Success },
    ]);
    fixture.componentRef.setInput('targetLabel', 'TG:80%');
    fixture.componentRef.setInput('status', 'status');
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const lefts = [...host.querySelectorAll<HTMLElement>('[style*="left"]')].map(
      (el) => el.style.left,
    );
    const widths = [...host.querySelectorAll<HTMLElement>('[style*="width"]')].map(
      (el) => el.style.width,
    );
    return { host, lefts, widths };
  };

  it('scales from the first zone to the last, not from 0', () => {
    const { host, lefts, widths } = render(90);
    expect(host.getAttribute('aria-valuemin')).toBe('60');
    expect(host.getAttribute('aria-valuemax')).toBe('100');
    expect(widths).toEqual(['25%', '75%']);
    // Target marker, value inside the bar, value marker.
    expect(lefts).toEqual(['50%', '75%', '75%']);
  });

  it('keeps a value outside the scale on the edge of the bar', () => {
    expect(render(40).lefts.slice(1)).toEqual(['0%', '0%']);
    expect(render(120).lefts.slice(1)).toEqual(['100%', '100%']);
  });
});
