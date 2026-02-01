const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const { sendActivityEvent } = require('../kafkaProducer');
const router = express.Router();

router.post('/ingest', authenticateToken, async (req, res) => {
    const { metrics, window_start, window_end } = req.body;

    // Basic Validation
    if (!metrics || !window_start || !window_end) {
        return res.status(400).json({ error: 'Missing required fields: metrics, window_start, window_end' });
    }

    // Construct Event (Enrich with User ID from token -- TRUSTED SOURCE)
    const activityEvent = {
        user_id: req.user.id,
        role: req.user.role, // Useful for downstream filtering if needed
        timestamp: new Date().toISOString(),
        window_start,
        window_end,
        metrics: {
            mouse_moves: !!metrics.mouse_moves, // Ensure boolean
            click_count: parseInt(metrics.click_count || 0),
            keypress_count: parseInt(metrics.keypress_count || 0),
            scroll_count: parseInt(metrics.scroll_count || 0)
        }
    };

    try {
        await sendActivityEvent(activityEvent);
        res.status(202).json({ status: 'queued' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to ingest event' });
    }
});

module.exports = router;
