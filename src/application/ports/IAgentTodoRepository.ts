import { AgentTodo } from '../../domain/entities/AgentTodo';
import { TodoStatus } from '../../domain/value-objects/TodoStatus';

export interface WriteTodosInput {
  sessionId: string;
  todos: Array<{
    title: string;
    detail?: string;
    status?: TodoStatus;
  }>;
}

export interface IAgentTodoRepository {
  replaceAll(input: WriteTodosInput): Promise<AgentTodo[]>;
  list(sessionId: string): Promise<AgentTodo[]>;
  updateStatus(sessionId: string, todoId: string, status: TodoStatus): Promise<AgentTodo>;
}
