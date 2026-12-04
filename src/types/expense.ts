export type ExpenseCategory =
  | 'Food'
  | 'Travel'
  | 'Shopping'
  | 'Bills'
  | 'Entertainment'
  | 'Education'
  | 'Other';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  note?: string;
  createdAt: number;
}

export interface ExpenseFormData {
  title: string;
  amount: string;
  category: ExpenseCategory;
  date: string;
  note: string;
}

export interface ValidationErrors {
  title?: string;
  amount?: string;
  category?: string;
  date?: string;
}

export interface SummaryStats {
  totalSpent: number;
  thisMonthSpent: number;
  count: number;
}

export interface CategorySummary {
  category: ExpenseCategory;
  total: number;
  percentage: number;
  count: number;
  color: string;
}
