import { TodoStatus } from '../value-objects/TodoStatus';

export interface AgentTodo {
  id: string;
  sessionId: string;
  title: string;
  detail?: string;
  status: TodoStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAgentTodoInput {
  sessionId: string;
  title: string;
  detail?: string;
  status?: TodoStatus;
}

export function createAgentTodo(input: CreateAgentTodoInput): AgentTodo {
  if (!input.title.trim()) {
    throw new Error('Todo title is required');
  }

  const now = new Date();
  return {
    id: crypto.randomUUID(),
    sessionId: input.sessionId,
    title: input.title.trim(),
    detail: input.detail,
    status: input.status ?? 'pending',
    createdAt: now,
    updatedAt: now,
  };
}

export function updateAgentTodoStatus(todo: AgentTodo, status: TodoStatus): AgentTodo {
  return {
    ...todo,
    status,
    updatedAt: new Date(),
  };
}
