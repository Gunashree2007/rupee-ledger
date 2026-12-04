import { Pencil, Plus, Receipt, Trash2 } from 'lucide-react';
import type { Expense } from '../types/expense';
import {
  CATEGORY_BADGE_CLASSES,
  formatDisplayDate,
  formatINR,
} from '../utils/expenseLogic';

interface ExpenseListProps {
  expenses: Expense[];
  totalCount: number;
  onEdit: (expense: Expense) => void;
  onDeleteRequest: (expense: Expense) => void;
  onAddClick: () => void;
  onClearFilters: () => void;
}

export function ExpenseList({
  expenses,
  totalCount,
  onEdit,
  onDeleteRequest,
  onAddClick,
  onClearFilters,
}: ExpenseListProps) {
  if (totalCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <Receipt className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          No expenses recorded yet
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Start tracking your daily spending in ₹ by adding your first expense.
        </p>
        <button
          type="button"
          onClick={onAddClick}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add First Expense</span>
        </button>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs">
        <h3 className="text-base font-semibold text-slate-900">
          No matching expenses found
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Try changing your search term or selecting a different category filter.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
        >
          Clear Filters
        </button>
      </div>
    );
  }

  return (
    <div
      className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs"
      data-testid="expense-list"
    >
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
              <th scope="col" className="px-5 py-3">
                Title
              </th>
              <th scope="col" className="px-4 py-3">
                Category
              </th>
              <th scope="col" className="px-4 py-3">
                Date
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Amount
              </th>
              <th scope="col" className="px-5 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {expenses.map((expense) => (
              <tr
                key={expense.id}
                className="transition-colors hover:bg-slate-50/70"
              >
                <td className="px-5 py-3.5 align-top">
                  <div className="font-medium text-slate-900">{expense.title}</div>
                  {expense.note && (
                    <p className="mt-0.5 text-xs text-slate-500 line-clamp-2">
                      {expense.note}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3.5 align-top whitespace-nowrap">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${CATEGORY_BADGE_CLASSES[expense.category]}`}
                  >
                    {expense.category}
                  </span>
                </td>
                <td className="px-4 py-3.5 align-top font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                  {formatDisplayDate(expense.date)}
                </td>
                <td className="px-4 py-3.5 align-top text-right font-mono font-medium text-slate-900 tabular-nums whitespace-nowrap">
                  {formatINR(expense.amount)}
                </td>
                <td className="px-5 py-3.5 align-top text-right whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(expense)}
                      aria-label={`Edit ${expense.title}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRequest(expense)}
                      aria-label={`Delete ${expense.title}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-rose-700 transition-colors hover:border-rose-200 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile List View */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {expenses.map((expense) => (
          <li key={expense.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900">{expense.title}</p>
                {expense.note && (
                  <p className="mt-0.5 text-xs text-slate-500">{expense.note}</p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${CATEGORY_BADGE_CLASSES[expense.category]}`}
                  >
                    {expense.category}
                  </span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {formatDisplayDate(expense.date)}
                  </span>
                </div>
              </div>
              <p className="font-mono text-base font-semibold text-slate-900 tabular-nums whitespace-nowrap shrink-0">
                {formatINR(expense.amount)}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => onEdit(expense)}
                aria-label={`Edit ${expense.title}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteRequest(expense)}
                aria-label={`Delete ${expense.title}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-rose-700 transition-colors hover:border-rose-200 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
