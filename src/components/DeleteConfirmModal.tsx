import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Expense } from '../types/expense';
import { formatDisplayDate, formatINR } from '../utils/expenseLogic';

interface DeleteConfirmModalProps {
  expense: Expense | null;
  onCancel: () => void;
  onConfirm: (expense: Expense) => void;
}

export function DeleteConfirmModal({
  expense,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!expense) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expense, onCancel]);

  if (!expense) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-lg sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="delete-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              Delete expense?
            </h2>
            <p id="delete-modal-desc" className="mt-1 text-sm text-slate-600">
              Are you sure you want to remove{' '}
              <span className="font-medium text-slate-900">{expense.title}</span> (
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {formatINR(expense.amount)}
              </span>{' '}
              on {formatDisplayDate(expense.date)})? This cannot be undone.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(expense)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2 cursor-pointer"
          >
            Delete Expense
          </button>
        </div>
      </div>
    </div>
  );
}
