'use client';

import { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Filter, X, LogOut } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { TodoItem, FilterPriority, FilterStatus } from '@/lib/types';
import { storage } from '@/lib/storage';
import TodoForm from '@/components/todo-form';
import TodoList from '@/components/todo-list';
import FilterBar from '@/components/filter-bar';

export default function Home() {
  const { data: session } = useSession()
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<FilterPriority>('all');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');

  useEffect(() => {
    const loadTodos = async () => {
      const todos = await storage.getTodos();
      setTodos(todos);
    };
    loadTodos();

    // SSE connection for real-time updates
    const eventSource = new EventSource('/api/sse');

    eventSource.onmessage = async (event) => {
      const message = JSON.parse(event.data);
      if (message.event === 'todo-created' || message.event === 'todo-updated' || message.event === 'todo-deleted') {
        const updatedTodos = await storage.getTodos();
        setTodos(updatedTodos);
      }
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      const matchesSearch =
        searchQuery === '' ||
        todo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (todo.description && todo.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesPriority = priorityFilter === 'all' || todo.priority === priorityFilter;

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'completed' && todo.completed) ||
        (statusFilter === 'active' && !todo.completed);

      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [todos, searchQuery, priorityFilter, statusFilter]);

  const handleAddTodo = async (todo: TodoItem) => {
    await storage.addTodo(todo);
    const todos = await storage.getTodos();
    setTodos(todos);
    setShowForm(false);
  };

  const handleToggleTodo = async (id: string) => {
    const todo = todos.find(t => t.id === id);
    if (todo) {
      await storage.toggleTodo(id, todo.completed);
      const updatedTodos = await storage.getTodos();
      setTodos(updatedTodos);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    await storage.deleteTodo(id);
    const updatedTodos = await storage.getTodos();
    setTodos(updatedTodos);
  };

  const handleUpdateTodo = async (id: string, updates: Partial<TodoItem>) => {
    await storage.updateTodo(id, updates);
    const updatedTodos = await storage.getTodos();
    setTodos(updatedTodos);
  };

  const handleCopy = async (copiedTodo: TodoItem) => {
    await storage.addTodo(copiedTodo);
    const updatedTodos = await storage.getTodos();
    setTodos(updatedTodos);
    setShowForm(true);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setPriorityFilter('all');
    setStatusFilter('all');
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' })
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
                TODO マネージャー
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                タスクを効率的に管理しましょう
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  ログインユーザー
                </p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {session?.user?.name}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors shadow-lg hover:shadow-xl"
                title="ログアウト"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <FilterBar
          searchQuery={searchQuery}
          priorityFilter={priorityFilter}
          statusFilter={statusFilter}
          onSearchChange={setSearchQuery}
          onPriorityChange={setPriorityFilter}
          onStatusChange={setStatusFilter}
          onClearFilters={handleClearFilters}
        />

        <div className="mb-6">
          {!showForm ? (
            <button
              onClick={() => setShowForm(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              新しいタスクを追加
            </button>
          ) : (
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  新しいタスク
                </h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </button>
              </div>
              <TodoForm onSubmit={handleAddTodo} onCancel={() => setShowForm(false)} />
            </div>
          )}
        </div>

        <TodoList
          todos={filteredTodos}
          onToggle={handleToggleTodo}
          onDelete={handleDeleteTodo}
          onUpdate={handleUpdateTodo}
          onCopy={handleCopy}
        />
      </div>
    </div>
  );
}
