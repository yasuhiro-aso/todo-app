import { TodoItem } from './types';

export const storage = {
  getTodos: async (): Promise<TodoItem[]> => {
    try {
      const response = await fetch('/api/todos');
      if (!response.ok) {
        throw new Error('Failed to fetch todos');
      }
      const data = await response.json();
      return data.map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.description || undefined,
        priority: item.priority as 'low' | 'medium' | 'high',
        dueDate: item.dueDate ? item.dueDate : undefined,
        categories: item.categories.map((c: any) => c.name),
        completed: item.completed,
        createdAt: item.createdAt,
      }));
    } catch (error) {
      console.error('Error fetching todos:', error);
      return [];
    }
  },

  addTodo: async (todo: TodoItem): Promise<void> => {
    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: todo.title,
          description: todo.description || '',
          priority: todo.priority,
          dueDate: todo.dueDate || '',
          categories: todo.categories || [],
        }),
      });
      if (!response.ok) {
        throw new Error('Failed to add todo');
      }
    } catch (error) {
      console.error('Error adding todo:', error);
      throw error;
    }
  },

  updateTodo: async (id: string, updates: Partial<TodoItem>): Promise<void> => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: updates.title,
          description: updates.description,
          priority: updates.priority,
          dueDate: updates.dueDate || '',
          completed: updates.completed,
          categories: updates.categories,
        }),
      });
      if (!response.ok) {
        throw new Error('Failed to update todo');
      }
    } catch (error) {
      console.error('Error updating todo:', error);
      throw error;
    }
  },

  deleteTodo: async (id: string): Promise<void> => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete todo');
      }
    } catch (error) {
      console.error('Error deleting todo:', error);
      throw error;
    }
  },

  toggleTodo: async (id: string, currentCompleted: boolean): Promise<void> => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !currentCompleted }),
      });
      if (!response.ok) {
        throw new Error('Failed to toggle todo');
      }
    } catch (error) {
      console.error('Error toggling todo:', error);
      throw error;
    }
  },
};
