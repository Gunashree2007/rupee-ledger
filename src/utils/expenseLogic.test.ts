import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCategoryBreakdown,
  computeSummaryStats,
  createSeedExpenses,
  filterExpenses,
  formatDisplayDate,
  formatINR,
  getTodayISODate,
  parseStoredExpenses,
  sortExpensesNewestFirst,
  validateExpenseInput,
} from './expenseLogic';
import type { Expense } from '../types/expense';

test('formatINR formats Indian Rupee numbers with en-IN grouping', () => {
  assert.equal(formatINR(500), '₹500');
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatINR(1500.5), '₹1,500.50');
  assert.equal(formatINR(0), '₹0');
});

test('getTodayISODate returns local YYYY-MM-DD', () => {
  const sampleDate = new Date(2026, 11, 3, 22, 15, 0);
  assert.equal(getTodayISODate(sampleDate), '2026-12-03');
});

test('formatDisplayDate formats ISO date cleanly', () => {
  assert.equal(formatDisplayDate('2026-12-03'), '03 Dec 2026');
});

test('validateExpenseInput catches empty title and non-positive amounts', () => {
  const emptyErrors = validateExpenseInput({
    title: '   ',
    amount: '0',
    category: 'Food',
    date: '2026-12-03',
    note: '',
  });
  assert.ok(emptyErrors.title);
  assert.ok(emptyErrors.amount);

  const negativeErrors = validateExpenseInput({
    title: 'Coffee',
    amount: '-45',
    category: 'Food',
    date: '2026-12-03',
    note: '',
  });
  assert.equal(negativeErrors.title, undefined);
  assert.ok(negativeErrors.amount);

  const validErrors = validateExpenseInput({
    title: 'Filter Coffee',
    amount: '120',
    category: 'Food',
    date: '2026-12-03',
    note: 'Morning snack',
  });
  assert.deepEqual(validErrors, {});
});

test('sortExpensesNewestFirst orders by date desc then createdAt desc', () => {
  const list: Expense[] = [
    { id: '1', title: 'Older', amount: 100, category: 'Food', date: '2026-12-01', createdAt: 100 },
    { id: '2', title: 'SameDayOld', amount: 200, category: 'Food', date: '2026-12-03', createdAt: 100 },
    { id: '3', title: 'SameDayNew', amount: 300, category: 'Food', date: '2026-12-03', createdAt: 200 },
  ];
  const sorted = sortExpensesNewestFirst(list);
  assert.deepEqual(
    sorted.map((x) => x.id),
    ['3', '2', '1']
  );
});

test('filterExpenses filters by category and title/note query', () => {
  const list: Expense[] = [
    { id: '1', title: 'Metro Card', amount: 450, category: 'Travel', date: '2026-12-03', createdAt: 1 },
    { id: '2', title: 'Masala Dosa', amount: 180, category: 'Food', date: '2026-12-03', createdAt: 2 },
    { id: '3', title: 'Bus Ticket', amount: 60, category: 'Travel', date: '2026-12-02', note: 'Airport shuttle', createdAt: 3 },
  ];

  assert.equal(filterExpenses(list, 'Travel', '').length, 2);
  assert.equal(filterExpenses(list, 'All', 'dosa').length, 1);
  assert.equal(filterExpenses(list, 'Travel', 'airport').length, 1);
  assert.equal(filterExpenses(list, 'Food', 'metro').length, 0);
});

test('computeSummaryStats calculates total, this month, and count accurately', () => {
  const ref = new Date(2026, 11, 3); // Dec 2026
  const list: Expense[] = [
    { id: '1', title: 'Lunch', amount: 250, category: 'Food', date: '2026-12-03', createdAt: 1 },
    { id: '2', title: 'Rent', amount: 15000, category: 'Bills', date: '2026-12-01', createdAt: 2 },
    { id: '3', title: 'Flight', amount: 4500, category: 'Travel', date: '2026-11-20', createdAt: 3 },
  ];
  const stats = computeSummaryStats(list, ref);
  assert.equal(stats.totalSpent, 19750);
  assert.equal(stats.thisMonthSpent, 15250);
  assert.equal(stats.count, 3);
});

test('computeCategoryBreakdown aggregates and sorts categories descending', () => {
  const list: Expense[] = [
    { id: '1', title: 'Lunch', amount: 300, category: 'Food', date: '2026-12-03', createdAt: 1 },
    { id: '2', title: 'Dinner', amount: 700, category: 'Food', date: '2026-12-03', createdAt: 2 },
    { id: '3', title: 'Cab', amount: 1000, category: 'Travel', date: '2026-12-02', createdAt: 3 },
  ];
  const breakdown = computeCategoryBreakdown(list);
  assert.equal(breakdown.length, 2);
  assert.equal(breakdown[0].total, 1000);
  assert.equal(breakdown[0].percentage, 50);
  assert.equal(breakdown[1].percentage, 50);
});

test('parseStoredExpenses handles null, corrupt JSON, and valid arrays', () => {
  assert.equal(parseStoredExpenses(null), null);
  assert.equal(parseStoredExpenses('{bad json'), null);
  assert.deepEqual(parseStoredExpenses('[]'), []);

  const seed = createSeedExpenses(new Date(2026, 11, 3));
  const parsed = parseStoredExpenses(JSON.stringify(seed));
  assert.ok(parsed);
  assert.equal(parsed.length, seed.length);
});
