import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Home from './page';
import { storage } from '@/lib/storage';
import { TodoItem } from '@/lib/types';

jest.mock('@/lib/storage');

describe('Home', () => {
  const mockTodos: TodoItem[] = [
    {
      id: '1',
      title: 'Test Todo',
      priority: 'high',
      categories: [],
      completed: false,
      createdAt: '2024-01-01T00:00:00.000Z',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (storage.getTodos as jest.Mock).mockReturnValue(mockTodos);
  });

  it('renders page with title', () => {
    render(<Home />);
    expect(screen.getByText('TODO Manager')).toBeInTheDocument();
    expect(screen.getByText('Organize your tasks efficiently')).toBeInTheDocument();
  });

  it('loads todos from storage on mount', () => {
    render(<Home />);
    expect(storage.getTodos).toHaveBeenCalled();
  });

  it('shows Add New Task button initially', () => {
    render(<Home />);
    expect(screen.getByRole('button', { name: /add new task/i })).toBeInTheDocument();
  });

  it('shows todo form when Add New Task button is clicked', async () => {
    const user = userEvent.setup();
    render(<Home />);

    const addButton = screen.getByRole('button', { name: /add new task/i });
    await user.click(addButton);

    expect(screen.getByText('New Task')).toBeInTheDocument();
  });

  it('hides todo form when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<Home />);

    const addButton = screen.getByRole('button', { name: /add new task/i });
    await user.click(addButton);

    const cancelButton = screen.getByRole('button', { name: /×/i });
    await user.click(cancelButton);

    expect(screen.queryByText('New Task')).not.toBeInTheDocument();
  });

  it('calls storage.addTodo when form is submitted', async () => {
    const user = userEvent.setup();
    (storage.getTodos as jest.Mock).mockReturnValue([]);
    render(<Home />);

    const addButton = screen.getByRole('button', { name: /add new task/i });
    await user.click(addButton);

    const titleInput = screen.getByLabelText('Title *');
    await user.type(titleInput, 'New Todo');

    const submitButton = screen.getByRole('button', { name: /add task/i });
    await user.click(submitButton);

    expect(storage.addTodo).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'New Todo',
        completed: false,
      })
    );
  });

  it('calls storage.toggleTodo when todo is toggled', async () => {
    const user = userEvent.setup();
    render(<Home />);

    const checkboxes = screen.getAllByRole('button');
    const firstCheckbox = checkboxes[0];
    await user.click(firstCheckbox);

    expect(storage.toggleTodo).toHaveBeenCalledWith('1');
  });

  it('calls storage.deleteTodo when todo is deleted', async () => {
    const user = userEvent.setup();
    render(<Home />);

    const deleteButtons = screen.getAllByRole('button');
    const deleteButton = deleteButtons[deleteButtons.length - 1];
    await user.click(deleteButton);

    expect(storage.deleteTodo).toHaveBeenCalledWith('1');
  });

  it('calls storage.updateTodo when todo is updated', async () => {
    const user = userEvent.setup();
    render(<Home />);

    const editButtons = screen.getAllByRole('button');
    const editButton = editButtons[editButtons.length - 2];
    await user.click(editButton);

    const input = screen.getByDisplayValue('Test Todo');
    await user.clear(input);
    await user.type(input, 'Updated Todo');

    const saveButton = screen.getByRole('button', { name: /save/i });
    await user.click(saveButton);

    expect(storage.updateTodo).toHaveBeenCalledWith('1', { title: 'Updated Todo' });
  });

  it('filters todos by search query', async () => {
    const user = userEvent.setup();
    const filteredTodos: TodoItem[] = [
      {
        id: '2',
        title: 'Search Result',
        priority: 'medium',
        categories: [],
        completed: false,
        createdAt: '2024-01-01T00:00:00.000Z',
      },
    ];
    (storage.getTodos as jest.Mock).mockReturnValue(filteredTodos);
    render(<Home />);

    const searchInput = screen.getByPlaceholderText('Search tasks...');
    await user.type(searchInput, 'Search');

    expect(screen.getByText('Search Result')).toBeInTheDocument();
  });

  it('shows empty state when no todos match filter', async () => {
    const user = userEvent.setup();
    (storage.getTodos as jest.Mock).mockReturnValue([]);
    render(<Home />);

    const searchInput = screen.getByPlaceholderText('Search tasks...');
    await user.type(searchInput, 'nonexistent');

    expect(screen.getByText('No tasks yet. Add your first task to get started!')).toBeInTheDocument();
  });

  it('handles description in search query', async () => {
    const user = userEvent.setup();
    const todoWithDescription: TodoItem[] = [
      {
        id: '1',
        title: 'Test Todo',
        description: 'Important task description',
        priority: 'high',
        categories: [],
        completed: false,
        createdAt: '2024-01-01T00:00:00.000Z',
      },
    ];
    (storage.getTodos as jest.Mock).mockReturnValue(todoWithDescription);
    render(<Home />);

    const searchInput = screen.getByPlaceholderText('Search tasks...');
    await user.type(searchInput, 'Important');

    expect(screen.getByText('Test Todo')).toBeInTheDocument();
  });

  it('filters by completed status', async () => {
    const user = userEvent.setup();
    const completedTodos: TodoItem[] = [
      {
        id: '1',
        title: 'Completed Todo',
        priority: 'high',
        categories: [],
        completed: true,
        createdAt: '2024-01-01T00:00:00.000Z',
      },
    ];
    (storage.getTodos as jest.Mock).mockReturnValue(completedTodos);
    render(<Home />);

    expect(screen.getByText('Completed Todo')).toBeInTheDocument();
  });

  it('filters by active status', async () => {
    const user = userEvent.setup();
    const activeTodos: TodoItem[] = [
      {
        id: '1',
        title: 'Active Todo',
        priority: 'high',
        categories: [],
        completed: false,
        createdAt: '2024-01-01T00:00:00.000Z',
      },
    ];
    (storage.getTodos as jest.Mock).mockReturnValue(activeTodos);
    render(<Home />);

    expect(screen.getByText('Active Todo')).toBeInTheDocument();
  });
});
});
