# 💰 Expense Tracker

A simple, responsive web application to track daily expenses. It supports full CRUD operations, category filtering, search, and a visual spending breakdown. Data is stored in the browser, so it persists across refreshes.

## ✨ Features

- **Create** – Add expenses with title, amount (₹), category, date, and an optional note
- **Read** – View all expenses sorted by newest first
- **Update** – Edit any existing expense
- **Delete** – Remove an expense with a confirmation prompt
- **Summary cards** – Total spent, this month's spending, and expense count
- **Filter and search** – Filter by category and search by title
- **Charts** – Spending by category using Recharts
- **Validation** – Prevents empty titles and zero or negative amounts
- **Responsive** – Works on mobile and desktop
- **Persistent** – Uses localStorage, no backend needed

## 🛠️ Tech Stack

- React (Hooks: useState, useEffect, useMemo)
- Tailwind CSS
- Recharts
- Browser localStorage

## 📁 Project Structure

```
src/
├── components/
│   ├── ExpenseForm.jsx
│   ├── ExpenseList.jsx
│   ├── ExpenseItem.jsx
│   ├── SummaryCards.jsx
│   └── CategoryChart.jsx
├── App.jsx
└── main.jsx
```

## 🚀 Getting Started

1. Clone the repository
   ```bash
   git clone https://github.com/<your-username>/expense-tracker.git
   cd expense-tracker
   ```
2. Install dependencies
   ```bash
   npm install
   ```
3. Start the development server
   ```bash
   npm run dev
   ```
4. Open the local URL shown in the terminal (usually `http://localhost:5173`)

## 🧪 How to Use

1. Fill in the form and click **Add Expense**
2. Use **Edit** or **Delete** on any expense in the list
3. Use the search box and category dropdown to narrow results
4. Check the chart to see where your money goes

## 🔮 Future Improvements

- Dark mode
- Export to CSV
- Monthly budget limits and alerts
- Firebase integration for login and cloud sync

## 🤖 Built With

Generated and refined using Google AI Studio.

## 📄 License

This project is licensed under the MIT License.
## Update
Added a new section on the feature-update branch.
