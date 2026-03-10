const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// GET /api/bookings - list all (optionally filter by date)
router.get('/', verifyToken, async (req, res) => {
    const { date, status } = req.query;
    let query = 'SELECT b.*, t.zone, t.capacity FROM bookings b LEFT JOIN tables_info t ON b.table_id = t.id';
    const params = [];
    const conditions = [];
    if (date) { conditions.push('b.booking_date = ?'); params.push(date); }
    if (status) { conditions.push('b.status = ?'); params.push(status); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY b.booking_date DESC, b.booking_time ASC';
    try {
        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/bookings/today - today's bookings
router.get('/today', verifyToken, async (req, res) => {
    try {
        const today = new Date().toISOString().slice(0, 10);
        const [rows] = await db.query(
            'SELECT * FROM bookings WHERE booking_date = ? ORDER BY booking_time ASC',
            [today]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/bookings - create new booking
router.post('/', async (req, res) => {
    const { guest_name, phone, booking_date, booking_time, guest_count, table_id, notes } = req.body;
    if (!guest_name || !phone || !booking_date || !booking_time || !guest_count) {
        return res.status(400).json({ error: 'Required fields: guest_name, phone, booking_date, booking_time, guest_count' });
    }
    try {
        const [result] = await db.query(
            'INSERT INTO bookings (guest_name, phone, booking_date, booking_time, guest_count, table_id, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [guest_name, phone, booking_date, booking_time, guest_count, table_id || null, notes || null]
        );
        // If table assigned, mark as reserved
        if (table_id) {
            await db.query('UPDATE tables_info SET status = "Reserved" WHERE id = ?', [table_id]);
        }
        res.status(201).json({ id: result.insertId, message: 'Booking created successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PATCH /api/bookings/:id - update status
router.patch('/:id', verifyToken, async (req, res) => {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Cancelled'];
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    try {
        await db.query('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id]);
        // If cancelled, free the table
        if (status === 'Cancelled') {
            const [rows] = await db.query('SELECT table_id FROM bookings WHERE id = ?', [req.params.id]);
            if (rows.length && rows[0].table_id) {
                await db.query('UPDATE tables_info SET status = "Available" WHERE id = ?', [rows[0].table_id]);
            }
        }
        res.json({ message: `Booking ${status.toLowerCase()} successfully` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/bookings/:id
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        await db.query('DELETE FROM bookings WHERE id = ?', [req.params.id]);
        res.json({ message: 'Booking deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
