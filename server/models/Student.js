const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    grade: String,
    parentContact: String,
    joinedDate: String,
    status: String
});

module.exports = mongoose.model('Student', studentSchema);
