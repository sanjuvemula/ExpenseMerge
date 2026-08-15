// Shared by the PersonalExpense schema (as its enum) and the controller
// (to validate incoming category values before hitting the database).
const EXPENSE_CATEGORIES = [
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

module.exports = { EXPENSE_CATEGORIES };
