const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// GET /api/dashboard/stats - admin analytics
router.get('/stats', verifyToken, async (req, res) => {
    try {
        const today = new Date().toISOString().slice(0, 10);

        // Today's revenue
        const [revenue] = await db.query(
            "SELECT COALESCE(SUM(total), 0) as today_revenue FROM bills WHERE DATE(paid_at) = ?", [today]
        );

        // Active bookings today
        const [bookings] = await db.query(
            "SELECT COUNT(*) as active_bookings FROM bookings WHERE booking_date = ? AND status != 'Cancelled'", [today]
        );

        // Table occupancy
        const [tables] = await db.query(
            `SELECT
        SUM(CASE WHEN status='Available' THEN 1 ELSE 0 END) as available,
        SUM(CASE WHEN status='Occupied' THEN 1 ELSE 0 END) as occupied,
        SUM(CASE WHEN status='Reserved' THEN 1 ELSE 0 END) as reserved,
        COUNT(*) as total
       FROM tables_info`
        );

        // Active orders
        const [orders] = await db.query(
            "SELECT COUNT(*) as active_orders FROM orders WHERE status IN ('Ordered','Preparing','Served')"
        );

        // Parking stats
        const [parking] = await db.query(
            `SELECT
        SUM(CASE WHEN status='Free' THEN 1 ELSE 0 END) as free,
        SUM(CASE WHEN status='Occupied' THEN 1 ELSE 0 END) as occupied
       FROM parking_slots`
        );

        // Recent bills (last 10)
        const [recentBills] = await db.query(
            `SELECT b.*, o.table_id FROM bills b JOIN orders o ON b.order_id = o.id ORDER BY b.paid_at DESC LIMIT 10`
        );

        // Sales by category today
        const [salesByCategory] = await db.query(
            `SELECT m.category, SUM(oi.quantity * oi.price) as revenue, SUM(oi.quantity) as quantity
       FROM order_items oi
       JOIN menu_items m ON oi.item_id = m.id
       JOIN orders o ON oi.order_id = o.id
       WHERE DATE(o.created_at) = ?
       GROUP BY m.category ORDER BY revenue DESC`, [today]
        );

        // Staff list
        const [staff] = await db.query('SELECT id, name, role, email, created_at FROM staff ORDER BY role');

        res.json({
            today_revenue: revenue[0].today_revenue,
            active_bookings: bookings[0].active_bookings,
            tables: tables[0],
            active_orders: orders[0].active_orders,
            parking: parking[0],
            recent_bills: recentBills,
            sales_by_category: salesByCategory,
            staff
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/dashboard/sales-report - shift-wise sales
router.get('/sales-report', verifyToken, async (req, res) => {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().slice(0, 10);
    try {
        const [rows] = await db.query(
            `SELECT
        CASE
          WHEN HOUR(o.created_at) BETWEEN 10 AND 14 THEN 'Lunch (10AM-3PM)'
          WHEN HOUR(o.created_at) BETWEEN 15 AND 20 THEN 'Evening (3PM-9PM)'
          ELSE 'Dinner (9PM-Close)'
        END as shift,
        COUNT(DISTINCT o.id) as orders,
        SUM(b.total) as revenue
       FROM orders o
       JOIN bills b ON o.id = b.order_id
       WHERE DATE(o.created_at) = ?
       GROUP BY shift ORDER BY MIN(o.created_at)`,
            [targetDate]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
