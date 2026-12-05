import { TestBed } from '@angular/core/testing';

import { LineChart } from './line-chart';

describe('LineChart', () => {
  const draw = (values: number[]) => {
    const fixture = TestBed.createComponent(LineChart);
    fixture.componentRef.setInput(
      'points',
      values.map((value, i) => ({ label: `P${i}`, value })),
    );
    fixture.componentRef.setInput('label', 'Trend');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    return element.querySelector('polyline')?.getAttribute('points');
  };

  it('spreads the points across the width and scales them between their min and max', () => {
    expect(draw([10, 30, 20])).toBe('0,38 50,2 100,20');
  });

  it('draws a flat series along the bottom', () => {
    expect(draw([5, 5])).toBe('0,38 100,38');
  });
});
