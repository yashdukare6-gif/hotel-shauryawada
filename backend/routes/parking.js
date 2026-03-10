const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// GET /api/parking/slots - all slots
router.get('/slots', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM parking_slots ORDER BY type, id');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/parking/assign - assign vehicle to slot
router.post('/assign', verifyToken, async (req, res) => {
    const { slot_id, vehicle_number } = req.body;
    if (!slot_id || !vehicle_number) return res.status(400).json({ error: 'slot_id and vehicle_number required' });
    try {
        const [slots] = await db.query('SELECT * FROM parking_slots WHERE id = ?', [slot_id]);
        if (!slots.length) return res.status(404).json({ error: 'Slot not found' });
        if (slots[0].status === 'Occupied') return res.status(400).json({ error: 'Slot already occupied' });
        await db.query(
            'UPDATE parking_slots SET status = "Occupied", vehicle_number = ?, entry_time = NOW(), exit_time = NULL WHERE id = ?',
            [vehicle_number.toUpperCase(), slot_id]
        );
        res.json({ message: `Vehicle ${vehicle_number} assigned to slot ${slot_id}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/parking/release - release a slot
router.post('/release', verifyToken, async (req, res) => {
    const { slot_id } = req.body;
    if (!slot_id) return res.status(400).json({ error: 'slot_id required' });
    try {
        const [slots] = await db.query('SELECT * FROM parking_slots WHERE id = ?', [slot_id]);
        if (!slots.length) return res.status(404).json({ error: 'Slot not found' });
        if (slots[0].status === 'Free') return res.status(400).json({ error: 'Slot is already free' });
        await db.query(
            'UPDATE parking_slots SET status = "Free", exit_time = NOW() WHERE id = ?',
            [slot_id]
        );
        res.json({ message: `Slot ${slot_id} released`, vehicle: slots[0].vehicle_number });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/parking/stats
router.get('/stats', verifyToken, async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT type,
        SUM(CASE WHEN status='Free' THEN 1 ELSE 0 END) as free_count,
        SUM(CASE WHEN status='Occupied' THEN 1 ELSE 0 END) as occupied_count,
        COUNT(*) as total
       FROM parking_slots GROUP BY type`
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
