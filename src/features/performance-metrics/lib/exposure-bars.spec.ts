import { aPolicy } from '@entities/policy/testing';

import { exposureBars } from './exposure-bars';

describe('exposureBars', () => {
  it('splits the premium by line, biggest first, labelled with its share', () => {
    expect(
      exposureBars([
        aPolicy({ lob: 'Umbrella', premium: 20 }),
        aPolicy({ lob: 'Marine Cargo', premium: 70 }),
        aPolicy({ lob: 'Umbrella', premium: 10 }),
      ]),
    ).toEqual([
      { label: 'Marine Cargo', value: 70, valueLabel: '70%' },
      { label: 'Umbrella', value: 30, valueLabel: '30%' },
    ]);
  });

  it('has no bars without premium', () => {
    expect(exposureBars([])).toEqual([]);
  });
});
