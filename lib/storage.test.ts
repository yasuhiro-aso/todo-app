import { storage } from './storage';
import { TodoItem } from './types';

describe('storage', () => {
  const mockTodo: TodoItem = {
    id: '1',
    title: 'Test Todo',
    description: 'Test description',
    priority: 'high',
    dueDate: '2024-12-31',
    categories: ['work', 'urgent'],
    completed: false,
    createdAt: '2024-01-01T00:00:00.000Z',
  };

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  describe('getTodos', () => {
    it('should return empty array when localStorage is empty', () => {
      const todos = storage.getTodos();
      expect(todos).toEqual([]);
    });

    it('should return empty array when window is undefined (SSR)', () => {
      const originalWindow = global.window;
      // @ts-ignore
      delete global.window;
      const todos = storage.getTodos();
      expect(todos).toEqual([]);
      global.window = originalWindow;
    });

    it('should return todos from localStorage', () => {
      localStorage.setItem('todo-app-items', JSON.stringify([mockTodo]));
      const todos = storage.getTodos();
      expect(todos).toEqual([mockTodo]);
    });

    it('should return empty array when localStorage has invalid data', () => {
      localStorage.setItem('todo-app-items', 'invalid json');
      const todos = storage.getTodos();
      expect(todos).toEqual([]);
    });

    it('should handle localStorage access errors gracefully', () => {
      const originalGetItem = Storage.prototype.getItem;
      Storage.prototype.getItem = jest.fn(() => {
        throw new Error('Storage error');
      });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const todos = storage.getTodos();
      expect(todos).toEqual([]);
      expect(consoleSpy).toHaveBeenCalled();

      Storage.prototype.getItem = originalGetItem;
      consoleSpy.mockRestore();
    });
  });

  describe('setTodos', () => {
    it('should save todos to localStorage', () => {
      storage.setTodos([mockTodo]);
      const stored = localStorage.getItem('todo-app-items');
      expect(stored).toBe(JSON.stringify([mockTodo]));
    });

    it('should handle localStorage write errors gracefully', () => {
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = jest.fn(() => {
        throw new Error('Storage error');
      });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      storage.setTodos([mockTodo]);
      expect(consoleSpy).toHaveBeenCalled();

      Storage.prototype.setItem = originalSetItem;
      consoleSpy.mockRestore();
    });

    it('should handle SSR case when window is undefined', () => {
      const originalWindow = global.window;
      // @ts-ignore
      delete global.window;
      
      // Should not throw error
      storage.setTodos([mockTodo]);
      
      global.window = originalWindow;
    });
  });

  describe('addTodo', () => {
    it('should add a todo to localStorage', () => {
      storage.addTodo(mockTodo);
      const todos = storage.getTodos();
      expect(todos).toEqual([mockTodo]);
    });

    it('should append todo to existing todos', () => {
      const mockTodo2: TodoItem = { ...mockTodo, id: '2', title: 'Second Todo' };
      storage.addTodo(mockTodo);
      storage.addTodo(mockTodo2);
      const todos = storage.getTodos();
      expect(todos).toHaveLength(2);
      expect(todos[0]).toEqual(mockTodo);
      expect(todos[1]).toEqual(mockTodo2);
    });
  });

  describe('updateTodo', () => {
    it('should update existing todo', () => {
      storage.addTodo(mockTodo);
      storage.updateTodo('1', { title: 'Updated Title', completed: true });
      const todos = storage.getTodos();
      expect(todos[0].title).toBe('Updated Title');
      expect(todos[0].completed).toBe(true);
    });

    it('should not update non-existent todo', () => {
      storage.addTodo(mockTodo);
      storage.updateTodo('999', { title: 'Updated Title' });
      const todos = storage.getTodos();
      expect(todos[0].title).toBe(mockTodo.title);
    });

    it('should handle partial updates', () => {
      storage.addTodo(mockTodo);
      storage.updateTodo('1', { completed: true });
      const todos = storage.getTodos();
      expect(todos[0].title).toBe(mockTodo.title);
      expect(todos[0].completed).toBe(true);
    });
  });

  describe('deleteTodo', () => {
    it('should delete existing todo', () => {
      storage.addTodo(mockTodo);
      storage.deleteTodo('1');
      const todos = storage.getTodos();
      expect(todos).toEqual([]);
    });

    it('should not delete non-existent todo', () => {
      storage.addTodo(mockTodo);
      storage.deleteTodo('999');
      const todos = storage.getTodos();
      expect(todos).toEqual([mockTodo]);
    });

    it('should delete correct todo when multiple exist', () => {
      const mockTodo2: TodoItem = { ...mockTodo, id: '2', title: 'Second Todo' };
      storage.addTodo(mockTodo);
      storage.addTodo(mockTodo2);
      storage.deleteTodo('1');
      const todos = storage.getTodos();
      expect(todos).toHaveLength(1);
      expect(todos[0].id).toBe('2');
    });
  });

  describe('toggleTodo', () => {
    it('should toggle completed status from false to true', () => {
      storage.addTodo(mockTodo);
      storage.toggleTodo('1');
      const todos = storage.getTodos();
      expect(todos[0].completed).toBe(true);
    });

    it('should toggle completed status from true to false', () => {
      const completedTodo: TodoItem = { ...mockTodo, completed: true };
      storage.addTodo(completedTodo);
      storage.toggleTodo('1');
      const todos = storage.getTodos();
      expect(todos[0].completed).toBe(false);
    });

    it('should not toggle non-existent todo', () => {
      storage.addTodo(mockTodo);
      storage.toggleTodo('999');
      const todos = storage.getTodos();
      expect(todos[0].completed).toBe(false);
    });
  });
});
