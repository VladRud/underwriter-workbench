import { openTasksText } from './greeting';

describe('openTasksText', () => {
  it('uses the singular only for one task', () => {
    expect(openTasksText(0)).toBe('You have 0 open tasks.');
    expect(openTasksText(1)).toBe('You have 1 open task.');
    expect(openTasksText(12)).toBe('You have 12 open tasks.');
  });
});
