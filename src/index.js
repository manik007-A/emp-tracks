const express = require('express');
const cors = require('cors');
const { connectProducer } = require('./kafkaProducer');
const authRoutes = require('./routes/authRoutes');
const activityRoutes = require('./routes/activityRoutes');
const statsRoutes = require('./routes/statsRoutes');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/auth', authRoutes);
app.use('/activity', activityRoutes);
app.use('/stats', statsRoutes);

// Health Check
app.get('/health', (req, res) => res.send('OK'));

// Start Server
const start = async () => {
    await connectProducer(); // Connect to Kafka before listening
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

start();
