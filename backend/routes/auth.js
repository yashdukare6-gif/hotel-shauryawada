const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });

    try {
        const [rows] = await db.query('SELECT * FROM staff WHERE email = ?', [email]);
        if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials.' });

        const staff = rows[0];
        const valid = await bcrypt.compare(password, staff.password_hash);
        if (!valid) return res.status(401).json({ error: 'Invalid credentials.' });

        const token = jwt.sign(
            { id: staff.id, name: staff.name, role: staff.role, email: staff.email },
            process.env.JWT_SECRET || 'shauryawada_secret_key_2024',
            { expiresIn: '8h' }
        );

        res.json({ token, staff: { id: staff.id, name: staff.name, role: staff.role, email: staff.email } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/auth/register (Admin only for seeding - disabled in prod)
router.post('/register', async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
        const hash = await bcrypt.hash(password, 10);
        const [result] = await db.query(
            'INSERT INTO staff (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [name, email, hash, role || 'Waiter']
        );
        res.status(201).json({ id: result.insertId, name, email, role });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
