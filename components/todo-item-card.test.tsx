import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoItemCard from './todo-item-card';
import { TodoItem } from '@/lib/types';

describe('TodoItemCard', () => {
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

  const mockOnToggle = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnUpdate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders todo item', () => {
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText('Test Todo')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();
  });

  it('calls onToggle when checkbox is clicked', () => {
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    const checkbox = screen.getByRole('button').firstElementChild;
    if (checkbox) {
      fireEvent.click(checkbox);
    }
    expect(mockOnToggle).toHaveBeenCalledWith('1');
  });

  it('handles case when checkbox element is null', () => {
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    const button = screen.getByRole('button');
    // Click the button directly instead of the checkbox element
    fireEvent.click(button);
    expect(mockOnToggle).toHaveBeenCalledWith('1');
  });

  it('calls onDelete when delete button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    const deleteButtons = screen.getAllByRole('button');
    const deleteButton = deleteButtons[deleteButtons.length - 1];
    await user.click(deleteButton);

    expect(mockOnDelete).toHaveBeenCalledWith('1');
  });

  it('enters edit mode when edit button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    const editButtons = screen.getAllByRole('button');
    const editButton = editButtons[editButtons.length - 2];
    await user.click(editButton);

    expect(screen.getByDisplayValue('Test Todo')).toBeInTheDocument();
  });

  it('saves edit when Save button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    const editButtons = screen.getAllByRole('button');
    const editButton = editButtons[editButtons.length - 2];
    await user.click(editButton);

    const input = screen.getByDisplayValue('Test Todo');
    await user.clear(input);
    await user.type(input, 'Updated Todo');
    
    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    expect(mockOnUpdate).toHaveBeenCalledWith('1', { title: 'Updated Todo' });
  });

  it('cancels edit when Cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    const editButtons = screen.getAllByRole('button');
    const editButton = editButtons[editButtons.length - 2];
    await user.click(editButton);

    const input = screen.getByDisplayValue('Test Todo');
    await user.clear(input);
    await user.type(input, 'Updated Todo');
    
    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    await user.click(cancelButton);

    expect(mockOnUpdate).not.toHaveBeenCalled();
    expect(screen.getByText('Test Todo')).toBeInTheDocument();
  });

  it('displays completed state with strikethrough', () => {
    const completedTodo: TodoItem = { ...mockTodo, completed: true };
    render(
      <TodoItemCard
        todo={completedTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    const title = screen.getByText('Test Todo');
    expect(title).toHaveClass('line-through');
  });

  it('displays priority badge', () => {
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('displays due date', () => {
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText(/12\/31\/2024/)).toBeInTheDocument();
  });

  it('displays categories', () => {
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText('work')).toBeInTheDocument();
    expect(screen.getByText('urgent')).toBeInTheDocument();
  });

  it('does not save edit with empty title', async () => {
    const user = userEvent.setup();
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    const editButtons = screen.getAllByRole('button');
    const editButton = editButtons[editButtons.length - 2];
    await user.click(editButton);

    const input = screen.getByDisplayValue('Test Todo');
    await user.clear(input);
    
    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);

    expect(mockOnUpdate).not.toHaveBeenCalled();
  });

  it('saves edit on Enter key press', async () => {
    const user = userEvent.setup();
    render(
      <TodoItemCard
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onUpdate={mockOnUpdate}
      />
    );

    const editButtons = screen.getAllByRole('button');
    const editButton = editButtons[editButtons.length - 2];
    await user.click(editButton);

    const input = screen.getByDisplayValue('Test Todo');
    await user.clear(input);
    await user.type(input, 'Updated Todo{Enter}');

    expect(mockOnUpdate).toHaveBeenCalledWith('1', { title: 'Updated Todo' });
  });
});
