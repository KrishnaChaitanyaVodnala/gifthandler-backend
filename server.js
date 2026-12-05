const express = require('express');
const { MongoClient, ObjectId } = require('mongodb'); // added ObjectId
require('dotenv').config();

const app = express();
app.use(express.json());

const client = new MongoClient(process.env.MONGO_URI);

// NEW: Register
app.post('/register', async (req, res) => {
    const { username, password, name, phone } = req.body;
    try {
        await client.connect();
        const db = client.db('GiftHandler');

        // Check both username AND phone in one query
        const existing = await db.collection('UserAccounts').findOne({ $or: [{ username }, { phone }] });
        if (existing) {
            const message = existing.username === username
                ? 'Username already taken'
                : 'Phone number already registered';
            return res.json({ success: false, message });
        }

        await db.collection('UserAccounts').insertOne({
            username, password, name, phone,
            events: []   // empty array; will fill when user creates events
        });
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// UPDATED: Login now returns username so Android knows who's logged in
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        await client.connect();
        const db = client.db('GiftHandler');
        const user = await db.collection('UserAccounts').findOne({ username, password });

        if (user) res.json({ success: true, username: user.username });
        else res.json({ success: false });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// NEW: Create Event
// 1. Insert into Events collection
// 2. Push the new event's _id into user's events array
app.post('/create-event', async (req, res) => {
    const { username, name, note } = req.body;
    try {
        await client.connect();
        const db = client.db('GiftHandler');

        const result = await db.collection('Events').insertOne({ owner: username, name, note });
        const objId = result.insertedId;

        await db.collection('UserAccounts').updateOne(
            { username },
            { $push: { events: objId } }
        );
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// NEW: Get all events for a user
// Reads user's events[] array, looks up each event by _id
app.get('/events', async (req, res) => {
    const { username } = req.query;
    try {
        await client.connect();
        const db = client.db('GiftHandler');

        const user = await db.collection('UserAccounts').findOne({ username });
        if (!user) return res.json({ success: false });

        const eventIds = user.events || []; // Has Event Ids
        const events = []; // To get Event id and name combinedly as each element
        for (const id of eventIds) {
            const ev = await db.collection('Events').findOne({ _id: id });
            if (ev) events.push({ id: ev._id.toString(), name: ev.name });
        }
        res.json({ success: true, events });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

// NEW: Get one event's detail (on Explore)
app.get('/event/:id', async (req, res) => {
    try {
        await client.connect();
        const db = client.db('GiftHandler');
        const ev = await db.collection('Events').findOne({ _id: new ObjectId(req.params.id) });

        if (ev) res.json({ success: true, name: ev.name, note: ev.note });
        else res.json({ success: false });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

app.get("/", (req, res) => {
    res.status(200).send("GiftHandler Backend is running");
});

app.listen(process.env.PORT || 3000, () => console.log('Running on port 3000'));
