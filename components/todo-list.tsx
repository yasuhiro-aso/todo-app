'use client';

import { TodoItem } from '@/lib/types';
import TodoItemCard from './todo-item-card';

interface TodoListProps {
  todos: TodoItem[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<TodoItem>) => void;
  onCopy?: (todo: TodoItem) => void;
}

export default function TodoList({ todos, onToggle, onDelete, onUpdate, onCopy }: TodoListProps) {
  if (todos.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          No tasks yet. Add your first task to get started!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {todos.map((todo) => (
        <TodoItemCard
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onUpdate={onUpdate}
          onCopy={onCopy}
        />
      ))}
    </div>
  );
}
