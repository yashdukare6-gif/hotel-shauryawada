const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

// GET /api/menu - get all items (optionally filter by category)
router.get('/', async (req, res) => {
    const { category } = req.query;
    let query = 'SELECT * FROM menu_items';
    const params = [];
    if (category) { query += ' WHERE category = ?'; params.push(category); }
    query += ' ORDER BY category, name';
    try {
        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/menu/:id
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM menu_items WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Item not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/menu - create new item (Admin/Manager)
router.post('/', verifyToken, requireRole('Admin', 'Manager'), async (req, res) => {
    const { name, category, price, image_url, is_available, is_popular } = req.body;
    if (!name || !category || !price) return res.status(400).json({ error: 'name, category, price required' });
    try {
        const [result] = await db.query(
            'INSERT INTO menu_items (name, category, price, image_url, is_available, is_popular) VALUES (?, ?, ?, ?, ?, ?)',
            [name, category, price, image_url || null, is_available !== false, is_popular || false]
        );
        res.status(201).json({ id: result.insertId, name, category, price });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PATCH /api/menu/:id - update item
router.patch('/:id', verifyToken, requireRole('Admin', 'Manager'), async (req, res) => {
    const { name, category, price, image_url, is_available, is_popular } = req.body;
    try {
        await db.query(
            'UPDATE menu_items SET name=COALESCE(?,name), category=COALESCE(?,category), price=COALESCE(?,price), image_url=COALESCE(?,image_url), is_available=COALESCE(?,is_available), is_popular=COALESCE(?,is_popular) WHERE id=?',
            [name, category, price, image_url, is_available, is_popular, req.params.id]
        );
        const [rows] = await db.query('SELECT * FROM menu_items WHERE id = ?', [req.params.id]);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/menu/:id
router.delete('/:id', verifyToken, requireRole('Admin', 'Manager'), async (req, res) => {
    try {
        await db.query('DELETE FROM menu_items WHERE id = ?', [req.params.id]);
        res.json({ message: 'Item deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
