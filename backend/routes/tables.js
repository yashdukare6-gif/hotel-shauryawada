const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// GET /api/tables - get all tables
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM tables_info ORDER BY id');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/tables/:id - get single table
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM tables_info WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Table not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PATCH /api/tables/:id - update table status
router.patch('/:id', verifyToken, async (req, res) => {
    const { status } = req.body;
    const validStatuses = ['Available', 'Occupied', 'Reserved'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status. Use: Available, Occupied, or Reserved' });
    }
    try {
        await db.query('UPDATE tables_info SET status = ? WHERE id = ?', [status, req.params.id]);
        const [rows] = await db.query('SELECT * FROM tables_info WHERE id = ?', [req.params.id]);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
