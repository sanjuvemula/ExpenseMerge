const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
    groupId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        required: true
    },
    title:{type:String, required: true},
    description: { type: String, required: false },
    totalAmount: {type: Number, required:true},
    split: [
        {
            email: {type: String, required: true},
            amount: {type: Number, required: true}
        }
    ],
    paidBy: { type: String, required: true },
    // Pass the function itself (not Date.now()), otherwise every document
    // gets the timestamp of when the server started.
    createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Expense', expenseSchema);