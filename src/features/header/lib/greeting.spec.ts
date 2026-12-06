import { tasksNoun } from './greeting';

describe('tasksNoun', () => {
  it('uses the singular only for one task', () => {
    expect(tasksNoun(0)).toBe('tasks');
    expect(tasksNoun(1)).toBe('task');
    expect(tasksNoun(12)).toBe('tasks');
    expect(tasksNoun(null)).toBe('tasks');
  });
});
