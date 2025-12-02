const mongoose = require('mongoose');

const instructorSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    subject: String,
    email: String,
    phone: String,
    status: String
});

module.exports = mongoose.model('Instructor', instructorSchema);
