import type {
  CategorySummary,
  Expense,
  ExpenseCategory,
  ExpenseFormData,
  SummaryStats,
  ValidationErrors,
} from '../types/expense';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Entertainment',
  'Education',
  'Other',
];

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Food: '#0D9488',
  Travel: '#2563EB',
  Shopping: '#D97706',
  Bills: '#DC2626',
  Entertainment: '#7C3AED',
  Education: '#059669',
  Other: '#64748B',
};

export const CATEGORY_BADGE_CLASSES: Record<ExpenseCategory, string> = {
  Food: 'bg-teal-50 text-teal-800 border-teal-200/70',
  Travel: 'bg-blue-50 text-blue-800 border-blue-200/70',
  Shopping: 'bg-amber-50 text-amber-800 border-amber-200/70',
  Bills: 'bg-rose-50 text-rose-800 border-rose-200/70',
  Entertainment: 'bg-violet-50 text-violet-800 border-violet-200/70',
  Education: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
  Other: 'bg-slate-100 text-slate-700 border-slate-200/80',
};

export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const hasFraction = Math.abs(safeAmount % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

export function getTodayISODate(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return isoDate;
  const dateObj = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(dateObj);
}

export function isValidCategory(value: string): value is ExpenseCategory {
  return (EXPENSE_CATEGORIES as string[]).includes(value);
}

export function validateExpenseInput(input: ExpenseFormData): ValidationErrors {
  const errors: ValidationErrors = {};

  const trimmedTitle = input.title.trim();
  if (!trimmedTitle) {
    errors.title = 'Please enter an expense title.';
  } else if (trimmedTitle.length > 100) {
    errors.title = 'Title must be 100 characters or fewer.';
  }

  const rawAmount = input.amount.trim();
  if (!rawAmount) {
    errors.amount = 'Please enter an amount in ₹.';
  } else {
    const parsed = Number(rawAmount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      errors.amount = 'Amount must be a positive number greater than ₹0.';
    } else if (parsed > 100_000_000) {
      errors.amount = 'Amount cannot exceed ₹10,00,00,000.';
    }
  }

  if (!isValidCategory(input.category)) {
    errors.category = 'Please choose a valid category.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Please select a valid date.';
  }

  return errors;
}

export function sortExpensesNewestFirst(expenses: Expense[]): Expense[] {
  return [...expenses].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt - a.createdAt;
  });
}

export function filterExpenses(
  expenses: Expense[],
  category: ExpenseCategory | 'All',
  searchQuery: string
): Expense[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return sortExpensesNewestFirst(
    expenses.filter((expense) => {
      const matchesCategory = category === 'All' || expense.category === category;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        expense.title.toLowerCase().includes(normalizedQuery) ||
        (expense.note?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    })
  );
}

export function computeSummaryStats(
  expenses: Expense[],
  referenceDate: Date = new Date()
): SummaryStats {
  const currentMonthPrefix = `${referenceDate.getFullYear()}-${String(
    referenceDate.getMonth() + 1
  ).padStart(2, '0')}`;

  let totalSpent = 0;
  let thisMonthSpent = 0;

  for (const item of expenses) {
    totalSpent += item.amount;
    if (item.date.startsWith(currentMonthPrefix)) {
      thisMonthSpent += item.amount;
    }
  }

  return {
    totalSpent: Math.round(totalSpent * 100) / 100,
    thisMonthSpent: Math.round(thisMonthSpent * 100) / 100,
    count: expenses.length,
  };
}

export function computeCategoryBreakdown(expenses: Expense[]): CategorySummary[] {
  const totals = new Map<ExpenseCategory, { total: number; count: number }>();
  let grandTotal = 0;

  for (const item of expenses) {
    grandTotal += item.amount;
    const prev = totals.get(item.category) ?? { total: 0, count: 0 };
    totals.set(item.category, {
      total: prev.total + item.amount,
      count: prev.count + 1,
    });
  }

  const summaries: CategorySummary[] = [];
  for (const category of EXPENSE_CATEGORIES) {
    const entry = totals.get(category);
    if (entry && entry.total > 0) {
      const roundedTotal = Math.round(entry.total * 100) / 100;
      summaries.push({
        category,
        total: roundedTotal,
        percentage: grandTotal > 0 ? Math.round((roundedTotal / grandTotal) * 1000) / 10 : 0,
        count: entry.count,
        color: CATEGORY_COLORS[category],
      });
    }
  }

  return summaries.sort((a, b) => b.total - a.total);
}

export function parseStoredExpenses(raw: string | null): Expense[] | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const validItems: Expense[] = [];
    for (const item of parsed) {
      if (
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Expense).id === 'string' &&
        typeof (item as Expense).title === 'string' &&
        typeof (item as Expense).amount === 'number' &&
        Number.isFinite((item as Expense).amount) &&
        (item as Expense).amount > 0 &&
        typeof (item as Expense).category === 'string' &&
        isValidCategory((item as Expense).category) &&
        typeof (item as Expense).date === 'string'
      ) {
        const exp = item as Expense;
        validItems.push({
          id: exp.id,
          title: exp.title,
          amount: exp.amount,
          category: exp.category,
          date: exp.date,
          note: typeof exp.note === 'string' && exp.note.trim() ? exp.note.trim() : undefined,
          createdAt: typeof exp.createdAt === 'number' ? exp.createdAt : 0,
        });
      }
    }
    return sortExpensesNewestFirst(validItems);
  } catch {
    return null;
  }
}

export function createSeedExpenses(referenceDate: Date = new Date()): Expense[] {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth(); // 0-indexed
  const currentDay = referenceDate.getDate();

  const fmt = (y: number, mZero: number, d: number) => {
    const dt = new Date(y, mZero, d);
    return getTodayISODate(dt);
  };

  const prevMonthDate = new Date(year, month - 1, 22);

  const items: Expense[] = [
    {
      id: 'seed-1',
      title: 'Weekly Organic Groceries',
      amount: 1840,
      category: 'Food',
      date: fmt(year, month, currentDay),
      note: 'Fresh vegetables, dairy, and pantry staples',
      createdAt: 1700000500000,
    },
    {
      id: 'seed-2',
      title: 'Electricity & Fiber Internet',
      amount: 2450,
      category: 'Bills',
      date: fmt(year, month, Math.max(1, currentDay - 1)),
      note: 'BESCOM bill and monthly broadband renewal',
      createdAt: 1700000400000,
    },
    {
      id: 'seed-3',
      title: 'Airport Cab & Metro Pass',
      amount: 920,
      category: 'Travel',
      date: fmt(year, month, Math.max(1, currentDay - 2)),
      createdAt: 1700000300000,
    },
    {
      id: 'seed-4',
      title: 'System Design Handbook',
      amount: 1299,
      category: 'Education',
      date: fmt(year, month, 1),
      note: 'Technical reference book',
      createdAt: 1700000200000,
    },
    {
      id: 'seed-5',
      title: 'Running Shoes & Socks',
      amount: 3499,
      category: 'Shopping',
      date: getTodayISODate(prevMonthDate),
      createdAt: 1700000100000,
    },
    {
      id: 'seed-6',
      title: 'Weekend IMAX Tickets',
      amount: 780,
      category: 'Entertainment',
      date: getTodayISODate(new Date(year, month - 1, 15)),
      createdAt: 1700000050000,
    },
  ];

  return sortExpensesNewestFirst(items);
}
