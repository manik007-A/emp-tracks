const express = require('express');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');
const db = require('../db');

const router = express.Router();

// Employee: View Own Data
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const result = await db.query(
            'SELECT date, total_working_seconds, total_idle_seconds, last_updated FROM daily_summaries WHERE user_id = $1 ORDER BY date DESC LIMIT 30',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Admin: View Combined Org Data
router.get('/admin/dashboard', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
    try {
        // Basic aggregation: Active users today, Total working hours today
        const summary = await db.query(`
      SELECT 
        COUNT(DISTINCT user_id) as active_users,
        SUM(total_working_seconds) as total_working_seconds,
        SUM(total_idle_seconds) as total_idle_seconds
      FROM daily_summaries 
      WHERE date = CURRENT_DATE
    `);

        // User list with today's status
        const users = await db.query(`
      SELECT u.id, u.email, ds.total_working_seconds, ds.total_idle_seconds 
      FROM users u
      LEFT JOIN daily_summaries ds ON u.id = ds.user_id AND ds.date = CURRENT_DATE
      WHERE u.role = 'EMPLOYEE'
    `);

        res.json({
            org_summary: summary.rows[0],
            employees: users.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Admin: Drilldown
router.get('/admin/user/:userId', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
    const { userId } = req.params;
    try {
        const result = await db.query(
            'SELECT date, total_working_seconds, total_idle_seconds FROM daily_summaries WHERE user_id = $1 ORDER BY date DESC LIMIT 30',
            [userId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
