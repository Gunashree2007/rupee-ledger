import type { Expense } from '../types/expense';
import { createSeedExpenses, parseStoredExpenses } from './expenseLogic';

export const STORAGE_KEY = 'rupeeledger_expenses_v1';

export function loadExpenses(): Expense[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = createSeedExpenses();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = parseStoredExpenses(raw);
    if (parsed !== null) {
      return parsed;
    }
    const seeded = createSeedExpenses();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  } catch {
    return createSeedExpenses();
  }
}

export function saveExpenses(expenses: Expense[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
