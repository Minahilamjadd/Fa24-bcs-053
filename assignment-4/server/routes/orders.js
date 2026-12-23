// Order routes - BOTH are protected: only a logged-in user can use them.
//   POST /api/orders  -> turn the cart into an order saved for the logged-in user
//   GET  /api/orders  -> list the logged-in user's own orders
//
// Important: the browser only sends product ids and quantities. The server looks up the
// prices in the database itself, so nobody can change a price by editing the request.
const express = require('express');
const { pool, query } = require('../db');
const requireAuth = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errors');

const router = express.Router();
router.use(requireAuth); // every route below needs a valid token

const NAME_RE = /^[A-Za-z][A-Za-z .'-]{1,49}$/;
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const PHONE_RE = /^(?:\+92|0)3\d{2}-?\d{7}$/;
const ADDRESS_RE = /^[A-Za-z0-9\s,.#\/'-]{10,120}$/;

router.post('/', asyncHandler(async (req, res) => {
  const body = req.body || {};

  // ----- 1. check the cart items -----
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return res.status(400).json({ error: 'items must be a non-empty array, e.g. [{ "id": "men-4", "qty": 2 }].' });
  }
  if (body.items.length > 100) {
    return res.status(400).json({ error: 'Too many items in one order (maximum 100).' });
  }

  const wanted = new Map(); // product id -> total quantity (same product twice is merged)
  for (const item of body.items) {
    const id = item && (item.id !== undefined ? item.id : item.productId);
    const qty = item && item.qty;
    if (typeof id !== 'string' || id === '') {
      return res.status(400).json({ error: 'Every item needs a product id (string).' });
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return res.status(400).json({ error: `Quantity for "${id}" must be a whole number from 1 to 99.` });
    }
    wanted.set(id, (wanted.get(id) || 0) + qty);
  }

  // ----- 2. check the customer details (optional; default to the account's details) -----
  const customer = body.customer && typeof body.customer === 'object' ? body.customer : {};
  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const name = str(customer.name) || req.user.name;
  const email = str(customer.email) || req.user.email;
  const phone = str(customer.phone);
  const address = str(customer.address);

  const details = {};
  if (!NAME_RE.test(name)) details.name = 'Enter a valid name.';
  if (!EMAIL_RE.test(email)) details.email = 'Enter a valid email address.';
  if (phone && !PHONE_RE.test(phone)) details.phone = 'Enter a valid mobile number, e.g. 0300-1234567.';
  if (address && !ADDRESS_RE.test(address)) details.address = 'Address must be at least 10 characters.';
  if (Object.keys(details).length > 0) {
    return res.status(400).json({ error: 'Please fix the highlighted fields.', details });
  }

  // ----- 3. get the real prices from the database -----
  const ids = [...wanted.keys()];
  const found = await query('SELECT id, name, sale_price FROM products WHERE id = ANY($1)', [ids]);
  const byId = new Map(found.rows.map((p) => [p.id, p]));
  const missing = ids.filter((id) => !byId.has(id));
  if (missing.length > 0) {
    return res.status(400).json({ error: `Unknown product id: ${missing.join(', ')}` });
  }

  const lines = ids.map((id) => {
    const p = byId.get(id);
    const qty = wanted.get(id);
    return { productId: id, name: p.name, price: p.sale_price, qty, subtotal: p.sale_price * qty };
  });
  const total = lines.reduce((sum, l) => sum + l.subtotal, 0);

  // ----- 4. save the order + its items together (one transaction: all or nothing) -----
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const orderResult = await client.query(
      `INSERT INTO orders (user_id, customer_name, email, phone, address, total)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, status, created_at`,
      [req.user.id, name, email, phone || null, address || null, total]
    );
    const order = orderResult.rows[0];
    for (const l of lines) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES ($1, $2, $3, $4, $5)',
        [order.id, l.productId, l.name, l.price, l.qty]
      );
    }
    await client.query('COMMIT');

    res.status(201).json({
      id: order.id,
      status: order.status,
      total,
      createdAt: order.created_at,
      customer: { name, email, phone: phone || null, address: address || null },
      items: lines,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}));

router.get('/', asyncHandler(async (req, res) => {
  const result = await query(
    `SELECT o.id, o.status, o.total, o.created_at AS "createdAt",
            COALESCE(
              json_agg(json_build_object('productId', i.product_id, 'name', i.name,
                                         'price', i.price, 'qty', i.qty) ORDER BY i.id)
              FILTER (WHERE i.id IS NOT NULL), '[]') AS items
     FROM orders o
     LEFT JOIN order_items i ON i.order_id = o.id
     WHERE o.user_id = $1
     GROUP BY o.id
     ORDER BY o.id DESC`,
    [req.user.id]
  );
  res.status(200).json(result.rows);
}));

module.exports = router;
