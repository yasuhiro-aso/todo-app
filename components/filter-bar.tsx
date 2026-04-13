'use client';

import { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { FilterPriority, FilterStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

interface FilterBarProps {
  searchQuery: string;
  priorityFilter: FilterPriority;
  statusFilter: FilterStatus;
  onSearchChange: (query: string) => void;
  onPriorityChange: (priority: FilterPriority) => void;
  onStatusChange: (status: FilterStatus) => void;
  onClearFilters: () => void;
}

export default function FilterBar({
  searchQuery,
  priorityFilter,
  statusFilter,
  onSearchChange,
  onPriorityChange,
  onStatusChange,
  onClearFilters,
}: FilterBarProps) {
  const [showFilters, setShowFilters] = useState(false);

  const hasActiveFilters = searchQuery || priorityFilter !== 'all' || statusFilter !== 'all';

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 mb-6">
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="タスクを検索..."
            className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            'px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2',
            showFilters || hasActiveFilters
              ? 'bg-blue-600 text-white'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
          )}
        >
          <Filter className="w-4 h-4" />
          フィルター
        </button>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="px-4 py-2 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg font-medium transition-colors hover:bg-red-200 dark:hover:bg-red-800 flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            クリア
          </button>
        )}
      </div>

      {showFilters && (
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              優先度
            </label>
            <select
              value={priorityFilter}
              onChange={(e) => onPriorityChange(e.target.value as FilterPriority)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            >
              <option value="all">すべての優先度</option>
              <option value="high">高</option>
              <option value="medium">中</option>
              <option value="low">低</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              ステータス
            </label>
            <select
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value as FilterStatus)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            >
              <option value="all">すべてのステータス</option>
              <option value="active">進行中</option>
              <option value="completed">完了</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
