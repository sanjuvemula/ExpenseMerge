// Mirrors the server list in expense-server/src/constants/expenseCategories.js.
// Kept client-side as well so the category dropdown is always usable, even if
// the request that refreshes it from the API fails. The server remains the
// authority and rejects anything outside its own enum.
export const EXPENSE_CATEGORIES = [
    'Food',
    'Transport',
    'Housing',
    'Utilities',
    'Shopping',
    'Health',
    'Entertainment',
    'Education',
    'Savings',
    'Other'
];
