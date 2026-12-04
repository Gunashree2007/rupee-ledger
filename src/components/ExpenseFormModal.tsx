import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type {
  Expense,
  ExpenseCategory,
  ExpenseFormData,
  ValidationErrors,
} from '../types/expense';
import {
  EXPENSE_CATEGORIES,
  getTodayISODate,
  validateExpenseInput,
} from '../utils/expenseLogic';

interface ExpenseFormModalProps {
  isOpen: boolean;
  editingExpense: Expense | null;
  onClose: () => void;
  onSave: (data: ExpenseFormData) => void;
}

function buildInitialFormData(editingExpense: Expense | null): ExpenseFormData {
  if (editingExpense) {
    return {
      title: editingExpense.title,
      amount: String(editingExpense.amount),
      category: editingExpense.category,
      date: editingExpense.date,
      note: editingExpense.note ?? '',
    };
  }
  return {
    title: '',
    amount: '',
    category: 'Food',
    date: getTodayISODate(),
    note: '',
  };
}

export function ExpenseFormModal({
  isOpen,
  editingExpense,
  onClose,
  onSave,
}: ExpenseFormModalProps) {
  const [formData, setFormData] = useState<ExpenseFormData>(() =>
    buildInitialFormData(editingExpense)
  );
  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (isOpen) {
      setFormData(buildInitialFormData(editingExpense));
      setErrors({});
    }
  }, [isOpen, editingExpense]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEditing = editingExpense !== null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateExpenseInput(formData);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    onSave({
      ...formData,
      title: formData.title.trim(),
      note: formData.note.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-lg sm:p-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <h2
            id="expense-modal-title"
            className="text-lg font-semibold text-slate-900"
          >
            {isEditing ? 'Edit Expense' : 'Add Expense'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close expense form"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="expense-title"
              className="block text-sm font-medium text-slate-700"
            >
              Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="expense-title"
              type="text"
              autoFocus
              value={formData.title}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, title: e.target.value }));
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'expense-title-error' : undefined}
              placeholder="e.g., Lunch, Metro recharge, Electricity bill"
              className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/20'
              }`}
            />
            {errors.title && (
              <p
                id="expense-title-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="expense-amount"
                className="block text-sm font-medium text-slate-700"
              >
                Amount (₹) <span className="text-rose-600">*</span>
              </label>
              <div className="relative mt-1.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500"
                >
                  ₹
                </span>
                <input
                  id="expense-amount"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={formData.amount}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, amount: e.target.value }));
                    if (errors.amount)
                      setErrors((prev) => ({ ...prev, amount: undefined }));
                  }}
                  aria-invalid={Boolean(errors.amount)}
                  aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
                  placeholder="0.00"
                  className={`w-full rounded-lg border py-2 pl-7 pr-3 font-mono text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.amount
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/20'
                  }`}
                />
              </div>
              {errors.amount && (
                <p
                  id="expense-amount-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-rose-600"
                >
                  {errors.amount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="expense-category"
                className="block text-sm font-medium text-slate-700"
              >
                Category
              </label>
              <select
                id="expense-category"
                value={formData.category}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    category: e.target.value as ExpenseCategory,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 cursor-pointer"
              >
                {EXPENSE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="expense-date"
              className="block text-sm font-medium text-slate-700"
            >
              Date
            </label>
            <input
              id="expense-date"
              type="date"
              value={formData.date}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, date: e.target.value }));
                if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
              }}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'expense-date-error' : undefined}
              className={`mt-1.5 w-full rounded-lg border px-3 py-2 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.date
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/20'
              }`}
            />
            {errors.date && (
              <p
                id="expense-date-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.date}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="expense-note"
              className="block text-sm font-medium text-slate-700"
            >
              Note <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="expense-note"
              rows={2}
              value={formData.note}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, note: e.target.value }))
              }
              placeholder="Add any extra details..."
              className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 cursor-pointer"
            >
              {isEditing ? 'Save Changes' : 'Save Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
