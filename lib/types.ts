export interface TodoItem {
  id: string;
  title: string;
  description?: string;
  priority: 'high' | 'medium' | 'low';
  dueDate?: string;
  categories: string[];
  completed: boolean;
  createdAt: string;
}

export type FilterPriority = 'all' | 'high' | 'medium' | 'low';
export type FilterStatus = 'all' | 'completed' | 'active';
