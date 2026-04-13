import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FilterBar from './filter-bar';
import { FilterPriority, FilterStatus } from '@/lib/types';

describe('FilterBar', () => {
  const mockOnSearchChange = jest.fn();
  const mockOnPriorityChange = jest.fn();
  const mockOnStatusChange = jest.fn();
  const mockOnClearFilters = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders search input and filter button', () => {
    render(
      <FilterBar
        searchQuery=""
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    expect(screen.getByPlaceholderText('Search tasks...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /filters/i })).toBeInTheDocument();
  });

  it('calls onSearchChange when search input is typed', async () => {
    const user = userEvent.setup();
    render(
      <FilterBar
        searchQuery=""
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const searchInput = screen.getByPlaceholderText('Search tasks...');
    await user.type(searchInput, 'test query');

    expect(mockOnSearchChange).toHaveBeenCalledWith('test query');
  });

  it('toggles filter panel when filter button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <FilterBar
        searchQuery=""
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const filterButton = screen.getByRole('button', { name: /filters/i });
    await user.click(filterButton);

    expect(screen.getByLabelText('Priority')).toBeInTheDocument();
    expect(screen.getByLabelText('Status')).toBeInTheDocument();
  });

  it('calls onPriorityChange when priority select is changed', async () => {
    const user = userEvent.setup();
    render(
      <FilterBar
        searchQuery=""
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const filterButton = screen.getByRole('button', { name: /filters/i });
    await user.click(filterButton);

    const prioritySelect = screen.getByLabelText('Priority');
    await user.selectOptions(prioritySelect, 'high');

    expect(mockOnPriorityChange).toHaveBeenCalledWith('high');
  });

  it('calls onStatusChange when status select is changed', async () => {
    const user = userEvent.setup();
    render(
      <FilterBar
        searchQuery=""
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const filterButton = screen.getByRole('button', { name: /filters/i });
    await user.click(filterButton);

    const statusSelect = screen.getByLabelText('Status');
    await user.selectOptions(statusSelect, 'completed');

    expect(mockOnStatusChange).toHaveBeenCalledWith('completed');
  });

  it('shows clear button when filters are active', () => {
    render(
      <FilterBar
        searchQuery="test"
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument();
  });

  it('calls onClearFilters when clear button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <FilterBar
        searchQuery="test"
        priorityFilter="high"
        statusFilter="completed"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const clearButton = screen.getByRole('button', { name: /clear/i });
    await user.click(clearButton);

    expect(mockOnClearFilters).toHaveBeenCalled();
  });

  it('does not show clear button when no filters are active', () => {
    render(
      <FilterBar
        searchQuery=""
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument();
  });

  it('highlights filter button when filters are active', () => {
    const { container } = render(
      <FilterBar
        searchQuery="test"
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const filterButton = screen.getByRole('button', { name: /filters/i });
    expect(filterButton).toHaveClass('bg-blue-600');
  });

  it('does not highlight filter button when no filters are active', () => {
    render(
      <FilterBar
        searchQuery=""
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const filterButton = screen.getByRole('button', { name: /filters/i });
    expect(filterButton).not.toHaveClass('bg-blue-600');
  });

  it('calls onPriorityChange with medium priority', async () => {
    const user = userEvent.setup();
    render(
      <FilterBar
        searchQuery=""
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const filterButton = screen.getByRole('button', { name: /filters/i });
    await user.click(filterButton);

    const prioritySelect = screen.getByLabelText('Priority');
    await user.selectOptions(prioritySelect, 'medium');

    expect(mockOnPriorityChange).toHaveBeenCalledWith('medium');
  });

  it('calls onPriorityChange with low priority', async () => {
    const user = userEvent.setup();
    render(
      <FilterBar
        searchQuery=""
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const filterButton = screen.getByRole('button', { name: /filters/i });
    await user.click(filterButton);

    const prioritySelect = screen.getByLabelText('Priority');
    await user.selectOptions(prioritySelect, 'low');

    expect(mockOnPriorityChange).toHaveBeenCalledWith('low');
  });

  it('calls onStatusChange with active status', async () => {
    const user = userEvent.setup();
    render(
      <FilterBar
        searchQuery=""
        priorityFilter="all"
        statusFilter="all"
        onSearchChange={mockOnSearchChange}
        onPriorityChange={mockOnPriorityChange}
        onStatusChange={mockOnStatusChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const filterButton = screen.getByRole('button', { name: /filters/i });
    await user.click(filterButton);

    const statusSelect = screen.getByLabelText('Status');
    await user.selectOptions(statusSelect, 'active');

    expect(mockOnStatusChange).toHaveBeenCalledWith('active');
  });
});
