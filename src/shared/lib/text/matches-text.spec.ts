import { matchesText } from './matches-text';

describe('matchesText', () => {
  it('finds the query in any value, ignoring case and surrounding spaces', () => {
    expect(matchesText(' RENEWAL ', 'Policy renewal', 'Michael')).toBe(true);
    expect(matchesText('chen', 'Quote', 'Sarah Chen')).toBe(true);
    expect(matchesText('cargo', 'Quote', 'Sarah Chen')).toBe(false);
  });

  it('matches everything with a blank query', () => {
    expect(matchesText('  ', 'anything')).toBe(true);
  });
});
