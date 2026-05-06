export type TodoStatus = 'pending' | 'in_progress' | 'completed';

export const TodoStatusValues: TodoStatus[] = ['pending', 'in_progress', 'completed'];

export function isValidTodoStatus(value: string): value is TodoStatus {
  return TodoStatusValues.includes(value as TodoStatus);
}
