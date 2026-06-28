const express = require('express');
const { MongoClient } = require('mongodb');
require('dotenv').config();

const app = express();
app.use(express.json());

const client = new MongoClient(process.env.MONGO_URI);

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        await client.connect();
        const db = client.db('GiftHandler');
        const user = await db.collection('UserAccounts').findOne({ username, password });

        if (user) res.json({ success: true });
        else res.json({ success: false });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
});

app.listen(process.env.PORT || 3000, () => console.log('Running on port 3000'));