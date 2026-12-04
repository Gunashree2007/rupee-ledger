import { Search, X } from 'lucide-react';
import type { ExpenseCategory } from '../types/expense';
import { EXPENSE_CATEGORIES } from '../utils/expenseLogic';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: ExpenseCategory | 'All';
  onCategoryChange: (category: ExpenseCategory | 'All') => void;
  totalCount: number;
  filteredCount: number;
  onClearFilters: () => void;
}

export function FilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  totalCount,
  filteredCount,
  onClearFilters,
}: FilterBarProps) {
  const hasActiveFilter = searchQuery.trim().length > 0 || selectedCategory !== 'All';

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <label htmlFor="expense-search" className="sr-only">
            Search expenses by title
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="expense-search"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title or note..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="sm:w-48">
          <label htmlFor="category-filter" className="sr-only">
            Filter by category
          </label>
          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(e) =>
              onCategoryChange(e.target.value as ExpenseCategory | 'All')
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 cursor-pointer"
          >
            <option value="All">All Categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <p className="text-xs text-slate-500 tabular-nums">
          Showing {filteredCount} of {totalCount}{' '}
          {totalCount === 1 ? 'expense' : 'expenses'}
        </p>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
