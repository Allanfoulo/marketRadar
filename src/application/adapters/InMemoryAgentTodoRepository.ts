import { AgentTodo, createAgentTodo, updateAgentTodoStatus } from '../../domain/entities/AgentTodo';
import { TodoStatus } from '../../domain/value-objects/TodoStatus';
import { IAgentTodoRepository, WriteTodosInput } from '../ports/IAgentTodoRepository';

export class InMemoryAgentTodoRepository implements IAgentTodoRepository {
  private readonly todosBySession = new Map<string, AgentTodo[]>();

  async replaceAll(input: WriteTodosInput): Promise<AgentTodo[]> {
    const todos = input.todos.map((todo) => createAgentTodo({
      sessionId: input.sessionId,
      title: todo.title,
      detail: todo.detail,
      status: todo.status,
    }));

    this.todosBySession.set(input.sessionId, todos);
    return todos;
  }

  async list(sessionId: string): Promise<AgentTodo[]> {
    return [...(this.todosBySession.get(sessionId) ?? [])];
  }

  async updateStatus(sessionId: string, todoId: string, status: TodoStatus): Promise<AgentTodo> {
    const todos = this.todosBySession.get(sessionId) ?? [];
    const todo = todos.find((candidate) => candidate.id === todoId);
    if (!todo) {
      throw new Error(`Todo not found: ${todoId}`);
    }

    const updatedTodo = updateAgentTodoStatus(todo, status);
    this.todosBySession.set(sessionId, todos.map((candidate) => (
      candidate.id === todoId ? updatedTodo : candidate
    )));

    return updatedTodo;
  }
}
