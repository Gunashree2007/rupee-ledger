import { useMemo, useState } from 'react';
import { CategoryChart } from './components/CategoryChart';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { ExpenseFormModal } from './components/ExpenseFormModal';
import { ExpenseList } from './components/ExpenseList';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { SummaryCards } from './components/SummaryCards';
import type { Expense, ExpenseCategory, ExpenseFormData } from './types/expense';
import {
  computeCategoryBreakdown,
  computeSummaryStats,
  filterExpenses,
  sortExpensesNewestFirst,
} from './utils/expenseLogic';
import { loadExpenses, saveExpenses } from './utils/storage';

function generateExpenseId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'All'>('All');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);

  const summaryStats = useMemo(() => computeSummaryStats(expenses), [expenses]);
  const categoryBreakdown = useMemo(
    () => computeCategoryBreakdown(expenses),
    [expenses]
  );
  const filteredExpenses = useMemo(
    () => filterExpenses(expenses, selectedCategory, searchQuery),
    [expenses, selectedCategory, searchQuery]
  );

  const handleOpenAddModal = () => {
    setEditingExpense(null);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (expense: Expense) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormOpen(false);
    setEditingExpense(null);
  };

  const handleSaveExpense = (formData: ExpenseFormData) => {
    const parsedAmount = Math.round(Number(formData.amount) * 100) / 100;
    const trimmedNote = formData.note.trim();

    if (editingExpense) {
      const updatedList = sortExpensesNewestFirst(
        expenses.map((item) =>
          item.id === editingExpense.id
            ? {
                ...item,
                title: formData.title.trim(),
                amount: parsedAmount,
                category: formData.category,
                date: formData.date,
                note: trimmedNote || undefined,
              }
            : item
        )
      );
      setExpenses(updatedList);
      saveExpenses(updatedList);
    } else {
      const newExpense: Expense = {
        id: generateExpenseId(),
        title: formData.title.trim(),
        amount: parsedAmount,
        category: formData.category,
        date: formData.date,
        note: trimmedNote || undefined,
        createdAt: Date.now(),
      };
      const nextList = sortExpensesNewestFirst([newExpense, ...expenses]);
      setExpenses(nextList);
      saveExpenses(nextList);
    }

    handleCloseFormModal();
  };

  const handleConfirmDelete = (expense: Expense) => {
    const nextList = expenses.filter((item) => item.id !== expense.id);
    setExpenses(nextList);
    saveExpenses(nextList);
    setDeletingExpense(null);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header onAddClick={handleOpenAddModal} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Expense Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track daily spending in ₹, organize categories, and keep every entry saved locally.
          </p>
        </div>

        <SummaryCards stats={summaryStats} />

        <CategoryChart breakdown={categoryBreakdown} />

        <section id="expenses" aria-label="Expense history" className="scroll-mt-20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
              Expense History
            </h2>
          </div>

          <FilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            totalCount={expenses.length}
            filteredCount={filteredExpenses.length}
            onClearFilters={handleClearFilters}
          />

          <ExpenseList
            expenses={filteredExpenses}
            totalCount={expenses.length}
            onEdit={handleOpenEditModal}
            onDeleteRequest={setDeletingExpense}
            onAddClick={handleOpenAddModal}
            onClearFilters={handleClearFilters}
          />
        </section>
      </main>

      <ExpenseFormModal
        isOpen={isFormOpen}
        editingExpense={editingExpense}
        onClose={handleCloseFormModal}
        onSave={handleSaveExpense}
      />

      <DeleteConfirmModal
        expense={deletingExpense}
        onCancel={() => setDeletingExpense(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
