'use client';

import { useState } from 'react';
import { Trash2, Edit2, Check, Calendar, Tag, AlertCircle, Copy } from 'lucide-react';
import { TodoItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import TodoForm from '@/components/todo-form';

interface TodoItemCardProps {
  todo: TodoItem;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<TodoItem>) => void;
  onCopy?: (todo: TodoItem) => void;
}

export default function TodoItemCard({ todo, onToggle, onDelete, onUpdate, onCopy }: TodoItemCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  const handleSaveEdit = (updatedTodo: TodoItem) => {
    onUpdate(todo.id, updatedTodo);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleCopy = () => {
    if (onCopy) {
      const copiedTodo: TodoItem = {
        ...todo,
        id: Date.now().toString(),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      onCopy(copiedTodo);
    }
  };

  const isOverdue = todo.dueDate && new Date(todo.dueDate) < new Date() && !todo.completed;

  const priorityColors = {
    high: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  };

  return (
    <div
      className={cn(
        'bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 transition-all duration-200 hover:shadow-lg',
        todo.completed && 'opacity-60'
      )}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggle(todo.id)}
          className={cn(
            'mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors',
            todo.completed
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-slate-300 dark:border-slate-600 hover:border-green-500'
          )}
        >
          {todo.completed && <Check className="w-3 h-3" />}
        </button>

        <div className="flex-1 min-w-0">
          {isEditing ? (
            <TodoForm
              initialValues={todo}
              isEdit={true}
              onSubmit={handleSaveEdit}
              onCancel={handleCancelEdit}
            />
          ) : (
            <>
              <h3
                className={cn(
                  'font-medium text-slate-900 dark:text-white',
                  todo.completed && 'line-through text-slate-500 dark:text-slate-400'
                )}
              >
                {todo.title}
              </h3>
              {todo.description && (
                <p
                  className={cn(
                    'text-sm text-slate-600 dark:text-slate-400 mt-1',
                    todo.completed && 'line-through'
                  )}
                >
                  {todo.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', priorityColors[todo.priority])}>
                  {todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)}
                </span>

                {todo.dueDate && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs',
                      isOverdue
                        ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        : 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
                    )}
                  >
                    <Calendar className="w-3 h-3" />
                    {new Date(todo.dueDate).toLocaleDateString()}
                    {isOverdue && <AlertCircle className="w-3 h-3" />}
                  </span>
                )}

                {todo.categories.map((category) => (
                  <span
                    key={category}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs"
                  >
                    <Tag className="w-3 h-3" />
                    {category}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex gap-2">
          {onCopy && (
            <button
              onClick={handleCopy}
              className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg transition-colors"
              title="コピー"
            >
              <Copy className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </button>
          )}
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <Edit2 className="w-4 h-4 text-slate-600 dark:text-slate-400" />
          </button>
          <button
            onClick={() => onDelete(todo.id)}
            className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
          </button>
        </div>
      </div>
    </div>
  );
}
