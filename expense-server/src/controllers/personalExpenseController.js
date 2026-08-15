const personalExpenseDao = require('../dao/personalExpenseDao');
const { EXPENSE_CATEGORIES } = require('../constants/expenseCategories');

// Resolves the date window for a request. Defaults to the current month,
// which is what the dashboard shows on first load.
const resolveDateRange = (query) => {
    if (query.from || query.to) {
        const from = query.from ? new Date(query.from) : undefined;
        const to = query.to ? new Date(query.to) : undefined;

        if ((from && isNaN(from)) || (to && isNaN(to))) {
            return { error: 'Invalid date range' };
        }

        return { from, to };
    }

    const now = new Date();
    const year = parseInt(query.year) || now.getFullYear();
    // Months arrive 1-based from the client, Date wants 0-based.
    const month = query.month ? parseInt(query.month) - 1 : now.getMonth();

    if (isNaN(year) || isNaN(month) || month < 0 || month > 11) {
        return { error: 'Invalid month or year' };
    }

    return {
        from: new Date(year, month, 1, 0, 0, 0, 0),
        // Day 0 of the next month is the last day of this one.
        to: new Date(year, month + 1, 0, 23, 59, 59, 999)
    };
};

const personalExpenseController = {
    getCategories: (request, response) => {
        response.status(200).json({ categories: EXPENSE_CATEGORIES });
    },

    create: async (request, response) => {
        try {
            const { title, amount, category, notes, date } = request.body;

            if (!title || String(title).trim().length === 0) {
                return response.status(400).json({ message: 'Title is required' });
            }

            const numericAmount = Number(amount);
            if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
                return response.status(400).json({
                    message: 'Amount must be a number greater than zero'
                });
            }

            if (category && !EXPENSE_CATEGORIES.includes(category)) {
                return response.status(400).json({ message: 'Invalid category' });
            }

            const spentOn = date ? new Date(date) : new Date();
            if (isNaN(spentOn)) {
                return response.status(400).json({ message: 'Invalid date' });
            }

            const expense = await personalExpenseDao.create({
                userEmail: request.user.email,
                title: String(title).trim(),
                amount: numericAmount,
                category: category || 'Other',
                notes: notes,
                date: spentOn
            });

            response.status(201).json({
                message: 'Expense recorded',
                expense: expense
            });
        } catch (error) {
            console.error(error);
            response.status(500).json({ message: 'Error creating expense' });
        }
    },

    list: async (request, response) => {
        try {
            const range = resolveDateRange(request.query);
            if (range.error) {
                return response.status(400).json({ message: range.error });
            }

            const page = parseInt(request.query.page) || 1;
            const limit = parseInt(request.query.limit) || 10;
            const skip = (page - 1) * limit;

            const category = request.query.category;
            if (category && !EXPENSE_CATEGORIES.includes(category)) {
                return response.status(400).json({ message: 'Invalid category' });
            }

            const { expenses, totalCount } = await personalExpenseDao.getPaginated(
                request.user.email,
                { from: range.from, to: range.to, category, limit, skip }
            );

            response.status(200).json({
                expenses: expenses,
                pagination: {
                    totalItems: totalCount,
                    totalPages: Math.ceil(totalCount / limit),
                    currentPage: page,
                    itemsPerPage: limit
                }
            });
        } catch (error) {
            console.error(error);
            response.status(500).json({ message: 'Error fetching expenses' });
        }
    },

    summary: async (request, response) => {
        try {
            const range = resolveDateRange(request.query);
            if (range.error) {
                return response.status(400).json({ message: range.error });
            }

            const summary = await personalExpenseDao.getSummary(
                request.user.email, range.from, range.to
            );

            response.status(200).json(summary);
        } catch (error) {
            console.error(error);
            response.status(500).json({ message: 'Error building summary' });
        }
    },

    update: async (request, response) => {
        try {
            const { expenseId } = request.params;
            const { title, amount, category, notes, date } = request.body;

            const updates = {};

            if (title !== undefined) {
                if (String(title).trim().length === 0) {
                    return response.status(400).json({ message: 'Title cannot be empty' });
                }
                updates.title = String(title).trim();
            }

            if (amount !== undefined) {
                const numericAmount = Number(amount);
                if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
                    return response.status(400).json({
                        message: 'Amount must be a number greater than zero'
                    });
                }
                updates.amount = numericAmount;
            }

            if (category !== undefined) {
                if (!EXPENSE_CATEGORIES.includes(category)) {
                    return response.status(400).json({ message: 'Invalid category' });
                }
                updates.category = category;
            }

            if (notes !== undefined) {
                updates.notes = notes;
            }

            if (date !== undefined) {
                const spentOn = new Date(date);
                if (isNaN(spentOn)) {
                    return response.status(400).json({ message: 'Invalid date' });
                }
                updates.date = spentOn;
            }

            const expense = await personalExpenseDao.update(
                expenseId, request.user.email, updates
            );

            if (!expense) {
                return response.status(404).json({ message: 'Expense not found' });
            }

            response.status(200).json({
                message: 'Expense updated',
                expense: expense
            });
        } catch (error) {
            console.error(error);
            response.status(500).json({ message: 'Error updating expense' });
        }
    },

    delete: async (request, response) => {
        try {
            const { expenseId } = request.params;

            const expense = await personalExpenseDao.delete(
                expenseId, request.user.email
            );

            if (!expense) {
                return response.status(404).json({ message: 'Expense not found' });
            }

            response.status(200).json({ message: 'Expense deleted' });
        } catch (error) {
            console.error(error);
            response.status(500).json({ message: 'Error deleting expense' });
        }
    }
};

module.exports = personalExpenseController;
