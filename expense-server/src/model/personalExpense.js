const mongoose = require('mongoose');
const { EXPENSE_CATEGORIES } = require('../constants/expenseCategories');

// Personal expenses belong to a single user and are deliberately not linked
// to a group, which is what separates them from the shared expenses in
// model/expense.js.
const personalExpenseSchema = new mongoose.Schema({
    userEmail: { type: String, required: true, index: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    category: {
        type: String,
        required: true,
        enum: EXPENSE_CATEGORIES,
        default: 'Other'
    },
    notes: { type: String, required: false },
    // The date the money was actually spent, which the user can backdate.
    date: { type: Date, required: true, default: Date.now },
    createdAt: { type: Date, default: Date.now }
});

// Supports the "my expenses for this month, newest first" query.
personalExpenseSchema.index({ userEmail: 1, date: -1 });

module.exports = mongoose.model('PersonalExpense', personalExpenseSchema);
