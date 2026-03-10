const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// GET /api/orders - list all orders
router.get('/', verifyToken, async (req, res) => {
    const { table_id, status } = req.query;
    let query = `SELECT o.*, t.zone, s.name as staff_name FROM orders o
    LEFT JOIN tables_info t ON o.table_id = t.id
    LEFT JOIN staff s ON o.staff_id = s.id`;
    const params = [];
    const conds = [];
    if (table_id) { conds.push('o.table_id = ?'); params.push(table_id); }
    if (status) { conds.push('o.status = ?'); params.push(status); }
    if (conds.length) query += ' WHERE ' + conds.join(' AND ');
    query += ' ORDER BY o.created_at DESC';
    try {
        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/orders/:id - single order with items
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
        if (!orders.length) return res.status(404).json({ error: 'Order not found' });
        const [items] = await db.query(
            `SELECT oi.*, m.name, m.category FROM order_items oi
       JOIN menu_items m ON oi.item_id = m.id WHERE oi.order_id = ?`,
            [req.params.id]
        );
        res.json({ ...orders[0], items });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/orders - create new order with items
router.post('/', verifyToken, async (req, res) => {
    const { table_id, items } = req.body; // items: [{item_id, quantity, price}]
    if (!table_id || !items || !items.length) {
        return res.status(400).json({ error: 'table_id and items required' });
    }
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        const [order] = await conn.query(
            'INSERT INTO orders (table_id, staff_id, status) VALUES (?, ?, "Ordered")',
            [table_id, req.user.id]
        );
        const orderId = order.insertId;
        for (const item of items) {
            await conn.query(
                'INSERT INTO order_items (order_id, item_id, quantity, price) VALUES (?, ?, ?, ?)',
                [orderId, item.item_id, item.quantity, item.price]
            );
        }
        await conn.query('UPDATE tables_info SET status = "Occupied" WHERE id = ?', [table_id]);
        await conn.commit();
        res.status(201).json({ id: orderId, message: 'Order created' });
    } catch (err) {
        await conn.rollback();
        res.status(500).json({ error: err.message });
    } finally {
        conn.release();
    }
});

// PATCH /api/orders/:id - update order status
router.patch('/:id', verifyToken, async (req, res) => {
    const { status } = req.body;
    const valid = ['Ordered', 'Preparing', 'Served', 'Billed'];
    if (!valid.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    try {
        await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
        // If billed, free table
        if (status === 'Billed') {
            const [rows] = await db.query('SELECT table_id FROM orders WHERE id = ?', [req.params.id]);
            if (rows.length) {
                await db.query('UPDATE tables_info SET status = "Available" WHERE id = ?', [rows[0].table_id]);
            }
        }
        res.json({ message: `Order status updated to ${status}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/orders/:id/items - add items to existing order
router.post('/:id/items', verifyToken, async (req, res) => {
    const { items } = req.body;
    if (!items || !items.length) return res.status(400).json({ error: 'items required' });
    try {
        for (const item of items) {
            await db.query(
                'INSERT INTO order_items (order_id, item_id, quantity, price) VALUES (?, ?, ?, ?)',
                [req.params.id, item.item_id, item.quantity, item.price]
            );
        }
        res.json({ message: 'Items added to order' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
