/** The noun after the open-tasks count: "1 open task", "12 open tasks"; plural while the count is unknown. */
export function tasksNoun(count: number | null): string {
  return count === 1 ? 'task' : 'tasks';
}
