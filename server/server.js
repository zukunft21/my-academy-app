require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');

const Student = require('./models/Student');
const Instructor = require('./models/Instructor');
const Payment = require('./models/Payment');
const Event = require('./models/Event');
const Activity = require('./models/Activity');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB:', err));

// GET all data
app.get('/api/data', async (req, res) => {
    try {
        const students = await Student.find();
        const instructors = await Instructor.find();
        const payments = await Payment.find();
        const events = await Event.find();
        const activities = await Activity.find().sort({ id: -1 }).limit(20); // Get latest 20

        res.json({
            students,
            instructors,
            payments,
            events,
            activities
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GENERIC CRUD HANDLERS
const createHandler = (Model) => async (req, res) => {
    try {
        const newItem = new Model({ ...req.body, id: Date.now() });
        await newItem.save();
        res.json(newItem);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateHandler = (Model) => async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const updatedItem = await Model.findOneAndUpdate({ id: id }, req.body, { new: true });
        if (updatedItem) {
            res.json(updatedItem);
        } else {
            res.status(404).json({ error: 'Item not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const deleteHandler = (Model) => async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        await Model.findOneAndDelete({ id: id });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Students Routes
app.post('/api/students', createHandler(Student));
app.put('/api/students/:id', updateHandler(Student));
app.delete('/api/students/:id', deleteHandler(Student));

// Instructors Routes
app.post('/api/instructors', createHandler(Instructor));
app.put('/api/instructors/:id', updateHandler(Instructor));
app.delete('/api/instructors/:id', deleteHandler(Instructor));

// Payments Routes
app.post('/api/payments', createHandler(Payment));
app.put('/api/payments/:id', updateHandler(Payment));
app.delete('/api/payments/:id', deleteHandler(Payment));

// Events Routes
app.post('/api/events', createHandler(Event));
app.put('/api/events/:id', updateHandler(Event));
app.delete('/api/events/:id', deleteHandler(Event));

// Activities Routes
app.post('/api/activities', async (req, res) => {
    try {
        const { message } = req.body;
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const log = new Activity({
            id: Date.now(),
            text: `[${timestamp}] ${message}`
        });
        await log.save();

        // Keep only last 20 activities
        const count = await Activity.countDocuments();
        if (count > 20) {
            const oldest = await Activity.find().sort({ id: 1 }).limit(count - 20);
            await Activity.deleteMany({ _id: { $in: oldest.map(a => a._id) } });
        }

        res.json(log);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/activities/:id', deleteHandler(Activity));

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
