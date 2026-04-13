import { render, screen } from '@testing-library/react';
import TodoList from './todo-list';
import { TodoItem } from '@/lib/types';

describe('TodoList', () => {
  const mockTodos: TodoItem[] = [
    {
      id: '1',
      title: 'First Todo',
      priority: 'high',
      categories: [],
      completed: false,
      createdAt: '2024-01-01T00:00:00.000Z',
    },
    {
      id: '2',
      title: 'Second Todo',
      priority: 'medium',
      categories: [],
      completed: true,
      createdAt: '2024-01-02T00:00:00.000Z',
    },
  ];

  const mockOnToggle = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnUpdate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders todos when provided', () => {
    render(
      <TodoList
        todos={mockTodos}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText('First Todo')).toBeInTheDocument();
    expect(screen.getByText('Second Todo')).toBeInTheDocument();
  });

  it('renders empty state when no todos', () => {
    render(
      <TodoList
        todos={[]}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText('No tasks yet. Add your first task to get started!')).toBeInTheDocument();
  });

  it('renders correct number of todo items', () => {
    const { container } = render(
      <TodoList
        todos={mockTodos}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    const todoCards = container.querySelectorAll('[class*="bg-white"]');
    expect(todoCards).toHaveLength(2);
  });
});
