const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    title: { type: String, required: true },
    instructor: String,
    room: String,
    start: Date,
    end: Date,
    color: String,
    students: [String]
});

module.exports = mongoose.model('Event', eventSchema);
