// Product routes (public - no login needed)
//   GET /api/products        -> list all products   (optional: ?section=men)
//   GET /api/products/:id    -> one product, or 404
const express = require('express');
const { query } = require('../db');
const { asyncHandler } = require('../middleware/errors');

const router = express.Router();

// sale_price is renamed to salePrice so the JSON looks exactly like the old products.json
const COLUMNS = 'id, name, image, section, price, discount, sale_price AS "salePrice", colors';

router.get('/', asyncHandler(async (req, res) => {
  const { section } = req.query;

  if (section === undefined) {
    const result = await query(`SELECT ${COLUMNS} FROM products ORDER BY position`);
    return res.status(200).json(result.rows);
  }

  if (typeof section !== 'string' || section.trim() === '') {
    return res.status(400).json({ error: 'section must be a single word, e.g. ?section=men' });
  }
  const result = await query(
    `SELECT ${COLUMNS} FROM products WHERE section = $1 ORDER BY position`,
    [section.trim().toLowerCase()]
  );
  res.status(200).json(result.rows);
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const result = await query(`SELECT ${COLUMNS} FROM products WHERE id = $1`, [req.params.id]);
  if (result.rowCount === 0) {
    return res.status(404).json({ error: `Product "${req.params.id}" was not found.` });
  }
  res.status(200).json(result.rows[0]);
}));

module.exports = router;
