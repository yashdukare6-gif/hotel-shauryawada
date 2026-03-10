const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');
const PDFDocument = require('pdfkit');

// POST /api/billing/generate - generate bill for an order
router.post('/generate', verifyToken, async (req, res) => {
    const { order_id, payment_mode } = req.body;
    if (!order_id || !payment_mode) return res.status(400).json({ error: 'order_id and payment_mode required' });

    try {
        // Fetch order details
        const [orders] = await db.query('SELECT o.*, t.zone FROM orders o LEFT JOIN tables_info t ON o.table_id = t.id WHERE o.id = ?', [order_id]);
        if (!orders.length) return res.status(404).json({ error: 'Order not found' });
        const order = orders[0];

        // Fetch order items
        const [items] = await db.query(
            `SELECT oi.quantity, oi.price, m.name, m.category
       FROM order_items oi JOIN menu_items m ON oi.item_id = m.id WHERE oi.order_id = ?`,
            [order_id]
        );

        // Calculate amounts
        const subtotal = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
        const gst = parseFloat((subtotal * 0.05).toFixed(2));
        const total = parseFloat((subtotal + gst).toFixed(2));

        // Do ALL DB operations BEFORE starting the PDF stream to avoid stream errors
        const [existingBill] = await db.query('SELECT id FROM bills WHERE order_id = ?', [order_id]);
        if (!existingBill.length) {
            await db.query(
                'INSERT INTO bills (order_id, subtotal, gst, total, payment_mode) VALUES (?, ?, ?, ?, ?)',
                [order_id, subtotal, gst, total, payment_mode]
            );
        }
        await db.query('UPDATE orders SET status = "Billed" WHERE id = ?', [order_id]);
        await db.query('UPDATE tables_info SET status = "Available" WHERE id = ?', [order.table_id]);

        // --- All DB done. Now stream PDF safely ---
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Invoice_Order_${order_id}.pdf`);

        const doc = new PDFDocument({ margin: 50, size: 'A4' });

        // Handle stream errors gracefully — prevent server crash
        doc.on('error', (err) => { console.error('PDF doc error:', err.message); });
        res.on('error', (err) => { console.error('Response stream error:', err.message); });

        doc.pipe(res);

        // PDF Header
        doc.rect(0, 0, doc.page.width, 115).fill('#C0392B');
        doc.fillColor('#FFF5E6').fontSize(26).font('Helvetica-Bold').text('Hotel Shauryawada', 50, 30, { align: 'center' });
        doc.fontSize(11).font('Helvetica').text('Famous Non-Veg Restaurant & Hotel | Pune, Maharashtra', 50, 62, { align: 'center' });
        doc.fontSize(10).text('Ph: +91 98765 43210 | GST: 27ABCDE1234F1Z5', 50, 82, { align: 'center' });

        // Invoice details
        doc.fillColor('#1A0A00').fontSize(13).font('Helvetica-Bold').text('TAX INVOICE', 50, 130, { align: 'center' });
        doc.moveTo(50, 148).lineTo(545, 148).lineWidth(1).strokeColor('#C0392B').stroke();

        doc.fontSize(10).font('Helvetica');
        const now = new Date();
        doc.fillColor('#333').text(`Invoice Date: ${now.toLocaleDateString('en-IN')}`, 50, 158);
        doc.text(`Invoice Time: ${now.toLocaleTimeString('en-IN')}`, 50, 172);
        doc.text(`Order No: #${order_id}`, 300, 158);
        doc.text(`Table: ${order.table_id} (${order.zone || ''})`, 300, 172);
        doc.text(`Payment: ${payment_mode}`, 300, 186);
        doc.moveTo(50, 202).lineTo(545, 202).strokeColor('#E0D0C0').stroke();

        // Items table header
        doc.rect(50, 210, 495, 22).fill('#E67E22');
        doc.fillColor('#FFF5E6').fontSize(10).font('Helvetica-Bold');
        doc.text('Item', 58, 216);
        doc.text('Category', 230, 216);
        doc.text('Qty', 340, 216, { width: 50, align: 'right' });
        doc.text('Rate', 395, 216, { width: 65, align: 'right' });
        doc.text('Amount', 460, 216, { width: 80, align: 'right' });

        // Items rows
        let y = 240;
        doc.fillColor('#1A0A00').font('Helvetica').fontSize(10);
        items.forEach((item, i) => {
            const amount = item.price * item.quantity;
            if (i % 2 === 0) { doc.rect(50, y - 4, 495, 18).fill('#FFF5E6'); }
            doc.fillColor('#1A0A00').text(item.name, 58, y);
            doc.text(item.category, 230, y);
            doc.text(String(item.quantity), 340, y, { width: 50, align: 'right' });
            doc.text(`Rs.${parseFloat(item.price).toFixed(2)}`, 395, y, { width: 65, align: 'right' });
            doc.text(`Rs.${amount.toFixed(2)}`, 460, y, { width: 80, align: 'right' });
            y += 20;
        });

        // Totals section
        y += 10;
        doc.moveTo(350, y).lineTo(545, y).strokeColor('#C0392B').lineWidth(1).stroke();
        y += 8;
        doc.fontSize(10).font('Helvetica');
        doc.fillColor('#333').text('Subtotal:', 350, y);
        doc.text(`Rs.${subtotal.toFixed(2)}`, 460, y, { width: 80, align: 'right' });
        y += 18;
        doc.text('GST (5%):', 350, y);
        doc.text(`Rs.${gst.toFixed(2)}`, 460, y, { width: 80, align: 'right' });
        y += 18;
        doc.rect(350, y - 2, 195, 22).fill('#C0392B');
        doc.fillColor('#FFF5E6').fontSize(12).font('Helvetica-Bold').text('TOTAL:', 358, y + 2);
        doc.text(`Rs.${total.toFixed(2)}`, 460, y + 2, { width: 80, align: 'right' });
        y += 30;

        // Footer
        doc.fillColor('#666').fontSize(9).font('Helvetica').text('Thank you for dining at Hotel Shauryawada!', 50, y + 10, { align: 'center' });
        doc.text('For queries: +91 98765 43210 | shauryawada@gmail.com', 50, y + 22, { align: 'center' });
        doc.end();

    } catch (err) {
        console.error('Billing error:', err.message);
        if (!res.headersSent) {
            res.status(500).json({ error: err.message });
        }
    }
});

// GET /api/billing/:order_id - get bill details
router.get('/:order_id', verifyToken, async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT b.*, o.table_id, o.status as order_status FROM bills b JOIN orders o ON b.order_id = o.id WHERE b.order_id = ?`,
            [req.params.order_id]
        );
        if (!rows.length) return res.status(404).json({ error: 'Bill not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
