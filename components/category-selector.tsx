'use client';

import { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';

interface CategorySelectorProps {
  selectedCategories: string[];
  onCategoriesChange: (categories: string[]) => void;
}

export default function CategorySelector({ selectedCategories, onCategoriesChange }: CategorySelectorProps) {
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (response.ok) {
        const data = await response.json();
        setAvailableCategories(data.map((c: any) => c.name));
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const addCategory = (category: string) => {
    if (category && !selectedCategories.includes(category)) {
      onCategoriesChange([...selectedCategories, category]);
    }
  };

  const removeCategory = (category: string) => {
    onCategoriesChange(selectedCategories.filter(c => c !== category));
  };

  const handleAddNewCategory = async () => {
    if (newCategory.trim()) {
      try {
        const response = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: newCategory.trim() }),
        });
        if (response.ok) {
          addCategory(newCategory.trim());
          setNewCategory('');
          await fetchCategories();
        }
      } catch (error) {
        console.error('Error creating category:', error);
      }
    }
  };

  const unselectedCategories = availableCategories.filter(c => !selectedCategories.includes(c));

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
        カテゴリ
      </label>
      
      <div className="space-y-2">
        {/* 選択済みカテゴリ */}
        {selectedCategories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedCategories.map((category) => (
              <span
                key={category}
                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm"
              >
                {category}
                <button
                  type="button"
                  onClick={() => removeCategory(category)}
                  className="hover:text-blue-600 dark:hover:text-blue-400"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* カテゴリ選択・追加 */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  addCategory(e.target.value);
                }
              }}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white appearance-none cursor-pointer"
              disabled={unselectedCategories.length === 0}
            >
              <option value="" disabled>
                {unselectedCategories.length > 0 ? 'カテゴリを選択...' : '利用可能なカテゴリなし'}
              </option>
              {unselectedCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddNewCategory())}
              placeholder="新しいカテゴリ"
              className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={handleAddNewCategory}
              className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-colors flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              追加
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
