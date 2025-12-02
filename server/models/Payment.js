const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    studentName: { type: String, required: true },
    amount: Number,
    date: String,
    status: String,
    method: String
});

module.exports = mongoose.model('Payment', paymentSchema);
