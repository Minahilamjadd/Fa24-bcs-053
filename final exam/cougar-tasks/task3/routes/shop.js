const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { renderNotFound } = require('../middleware/errors');

const router = express.Router();

router.get('/', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1, _id: -1 });
  res.render('index', {
    title: 'COUGAR | Fashion for Men, Women & Kids',
    bodyClass: 'is-home',
    products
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
