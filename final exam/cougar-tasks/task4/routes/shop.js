const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { renderNotFound } = require('../middleware/errors');
const { S, L } = require('../config');

const router = express.Router();

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 }
};

// Make characters like ( or * match literally instead of breaking the regex
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Query values can be arrays (?q=a&q=b), so only accept strings
const asText = (value) => (typeof value === 'string' ? value.trim() : '');

router.get('/', async (req, res) => {
  const q = asText(req.query.q);
  const category = asText(req.query.category);
  const sort = Object.hasOwn(SORTS, asText(req.query.sort)) ? req.query.sort : 'newest';

  const filter = {};
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  if (category) filter.category = category;

  const total = await Product.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / S));

  let page = Number.parseInt(req.query.page, 10);
  if (!(page >= 1)) page = 1;               // 0, negative or not a number
  if (page > totalPages) page = totalPages; // beyond the last page

  const products = await Product.find(filter).sort(SORTS[sort]).skip((page - 1) * S).limit(S);
  const categories = (await Product.distinct('category')).sort();
  const isEmptyShop = (await Product.countDocuments()) === 0;

  // Build links that keep the current search, category and sort
  const buildUrl = (params) => '/?' + new URLSearchParams(params).toString();
  const pageUrl = (n) => buildUrl({ q, category, sort, page: n });
  const tabUrl = (c) => buildUrl({ q, category: c, sort });

  // The landing animation shows only on the plain home page
  const isLanding = !['q', 'category', 'sort', 'page'].some((key) => key in req.query);

  res.render('index', {
    title: 'COUGAR | Fashion for Men, Women & Kids',
    bodyClass: isLanding ? 'is-home' : '',
    lowStock: L,
    isLanding, isEmptyShop, products, categories,
    q, category, sort, page, totalPages, total, pageUrl, tabUrl
  });
});

router.get('/products/:id', async (req, res) => {
  const { id } = req.params;
  // Check the ID format first so Mongoose never throws a CastError
  const product = mongoose.isObjectIdOrHexString(id) ? await Product.findById(id) : null;
  if (!product) return renderNotFound(res, 'Product not found');

  const related = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4);
  res.render('product', { title: `${product.name} | COUGAR`, bodyClass: '', product, related });
});

module.exports = router;
