const PersonalExpense = require('../model/personalExpense');

const personalExpenseDao = {
    create: async (data) => {
        const expense = new PersonalExpense(data);
        return await expense.save();
    },

    // Every read is scoped by userEmail so one user can never reach
    // another user's personal records.
    getPaginated: async (userEmail, { from, to, category, limit, skip }) => {
        const query = { userEmail };

        if (from || to) {
            query.date = {};
            if (from) query.date.$gte = from;
            if (to) query.date.$lte = to;
        }

        if (category) {
            query.category = category;
        }

        const [expenses, totalCount] = await Promise.all([
            PersonalExpense.find(query).sort({ date: -1 }).skip(skip).limit(limit),
            PersonalExpense.countDocuments(query)
        ]);

        return { expenses, totalCount };
    },

    getById: async (id, userEmail) => {
        return await PersonalExpense.findOne({ _id: id, userEmail });
    },

    update: async (id, userEmail, data) => {
        return await PersonalExpense.findOneAndUpdate(
            { _id: id, userEmail },
            data,
            { new: true, runValidators: true }
        );
    },

    delete: async (id, userEmail) => {
        return await PersonalExpense.findOneAndDelete({ _id: id, userEmail });
    },

    // Totals per category for a date range, plus the overall total.
    getSummary: async (userEmail, from, to) => {
        const match = { userEmail };
        if (from || to) {
            match.date = {};
            if (from) match.date.$gte = from;
            if (to) match.date.$lte = to;
        }

        const byCategory = await PersonalExpense.aggregate([
            { $match: match },
            {
                $group: {
                    _id: '$category',
                    total: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { total: -1 } }
        ]);

        const total = byCategory.reduce((sum, row) => sum + row.total, 0);
        const count = byCategory.reduce((sum, row) => sum + row.count, 0);

        return {
            total,
            count,
            byCategory: byCategory.map((row) => ({
                category: row._id,
                total: row.total,
                count: row.count
            }))
        };
    }
};

module.exports = personalExpenseDao;
