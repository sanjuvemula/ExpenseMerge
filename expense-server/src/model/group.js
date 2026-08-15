const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
    name: { type: String, required: true},
    description: { type: String, required: false },
    adminEmail: { type: String, required: true },
    // Pass the function itself (not Date.now()), otherwise every document
    // gets the timestamp of when the server started and sorting breaks.
    createdAt: { type: Date, default: Date.now },
    membersEmail: [String],
    thumbnail: { type: String, required: false },
    paymentStatus: {
        amount: Number,
        currency: String,
        date: Date,
        isPaid: Boolean,
    }
});

module.exports = mongoose.model('Group', groupSchema);