import { CalendarDays, IndianRupee, ReceiptText } from 'lucide-react';
import type { SummaryStats } from '../types/expense';
import { formatINR } from '../utils/expenseLogic';

interface SummaryCardsProps {
  stats: SummaryStats;
}

export function SummaryCards({ stats }: SummaryCardsProps) {
  const currentMonthLabel = new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <section
      id="overview"
      aria-label="Spending summary"
      className="scroll-mt-20 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5"
    >
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-600">Total Spent</p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <IndianRupee className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p
          data-testid="summary-total-spent"
          className="mt-3 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl"
        >
          {formatINR(stats.totalSpent)}
        </p>
        <p className="mt-1 text-xs text-slate-500">All recorded expenses</p>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-600">This Month&apos;s Spending</p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p
          data-testid="summary-month-spent"
          className="mt-3 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl"
        >
          {formatINR(stats.thisMonthSpent)}
        </p>
        <p className="mt-1 text-xs text-slate-500">{currentMonthLabel}</p>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-600">Number of Expenses</p>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <ReceiptText className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p
          data-testid="summary-expense-count"
          className="mt-3 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl"
        >
          {stats.count}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {stats.count === 1 ? '1 transaction logged' : `${stats.count} transactions logged`}
        </p>
      </div>
    </section>
  );
}
