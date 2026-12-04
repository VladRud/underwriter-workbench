/** "You have 12 open tasks." / "You have 1 open task." */
export function openTasksText(count: number): string {
  return `You have ${count} open ${count === 1 ? 'task' : 'tasks'}.`;
}
