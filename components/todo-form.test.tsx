import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoForm from './todo-form';
import { TodoItem } from '@/lib/types';

describe('TodoForm', () => {
  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders form with all fields', () => {
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    expect(screen.getByLabelText('Title *')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
    expect(screen.getByLabelText('Priority')).toBeInTheDocument();
    expect(screen.getByLabelText('Due Date')).toBeInTheDocument();
    expect(screen.getByLabelText('Categories')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Task' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  it('submits form with valid data', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    await user.type(screen.getByLabelText('Title *'), 'Test Todo');
    await user.type(screen.getByLabelText('Description'), 'Test description');
    await user.selectOptions(screen.getByLabelText('Priority'), 'high');
    await user.type(screen.getByLabelText('Due Date'), '2024-12-31');
    
    const categoryInput = screen.getByPlaceholderText('Add category');
    await user.type(categoryInput, 'work');
    await user.keyboard('{Enter}');
    
    await user.click(screen.getByRole('button', { name: 'Add Task' }));

    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        id: expect.any(String),
        title: 'Test Todo',
        description: 'Test description',
        priority: 'high',
        dueDate: '2024-12-31',
        categories: ['work'],
        completed: false,
        createdAt: expect.any(String),
      })
    );
  });

  it('submits form with minimal required data', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    await user.type(screen.getByLabelText('Title *'), 'Test Todo');
    await user.click(screen.getByRole('button', { name: 'Add Task' }));

    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Test Todo',
        completed: false,
      })
    );
  });

  it('does not submit form with empty title', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    await user.click(screen.getByRole('button', { name: 'Add Task' }));

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('calls onCancel when Cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('adds category when Add button is clicked', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    const categoryInput = screen.getByPlaceholderText('Add category');
    await user.type(categoryInput, 'urgent');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByText('urgent')).toBeInTheDocument();
    expect(categoryInput).toHaveValue('');
  });

  it('does not add duplicate category', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    const categoryInput = screen.getByPlaceholderText('Add category');
    await user.type(categoryInput, 'work');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    
    await user.type(categoryInput, 'work');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getAllByText('work')).toHaveLength(1);
  });

  it('removes category when x button is clicked', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    const categoryInput = screen.getByPlaceholderText('Add category');
    await user.type(categoryInput, 'work');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    const removeButton = screen.getByText('×');
    await user.click(removeButton);

    expect(screen.queryByText('work')).not.toBeInTheDocument();
  });

  it('adds category on Enter key press', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    const categoryInput = screen.getByPlaceholderText('Add category');
    await user.type(categoryInput, 'urgent');
    await user.keyboard('{Enter}');

    expect(screen.getByText('urgent')).toBeInTheDocument();
  });

  it('trims whitespace from title and description', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    await user.type(screen.getByLabelText('Title *'), '  Test Todo  ');
    await user.type(screen.getByLabelText('Description'), '  Test description  ');
    await user.click(screen.getByRole('button', { name: 'Add Task' }));

    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Test Todo',
        description: 'Test description',
      })
    );
  });

  it('handles empty description correctly', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    await user.type(screen.getByLabelText('Title *'), 'Test Todo');
    await user.click(screen.getByRole('button', { name: 'Add Task' }));

    const submittedTodo = mockOnSubmit.mock.calls[0][0] as TodoItem;
    expect(submittedTodo.description).toBeUndefined();
  });

  it('handles whitespace-only description', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    await user.type(screen.getByLabelText('Title *'), 'Test Todo');
    await user.type(screen.getByLabelText('Description'), '   ');
    await user.click(screen.getByRole('button', { name: 'Add Task' }));

    const submittedTodo = mockOnSubmit.mock.calls[0][0] as TodoItem;
    expect(submittedTodo.description).toBeUndefined();
  });

  it('saves edit on Enter key press in title field', async () => {
    const user = userEvent.setup();
    render(<TodoForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    await user.type(screen.getByLabelText('Title *'), 'Test Todo{Enter}');

    expect(mockOnSubmit).toHaveBeenCalled();
  });
});
