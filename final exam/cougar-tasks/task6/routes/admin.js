const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { renderNotFound } = require('../middleware/errors');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Make flash messages and login state available to every admin view
const setLocals = (req, res) => {
  res.locals.isAdmin = Boolean(req.session.isAdmin);
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
};

const showLogin = (req, res, status = 200) => {
  setLocals(req, res);
  res.status(status).render('admin/login', { title: 'Admin login | COUGAR', bodyClass: '' });
};

// ----- Public: login page only -----
router.get('/login', (req, res) => showLogin(req, res));

router.post('/login', (req, res) => {
  const password = req.body?.password;
  if (process.env.ADMIN_PASSWORD && password === process.env.ADMIN_PASSWORD) {
    req.session.isAdmin = true;
    return res.redirect('/admin/products');
  }
  req.flash('error', 'Incorrect password');
  showLogin(req, res, 401);
});

// ----- Everything below needs a logged-in admin -----
router.use(requireAdmin);

router.use((req, res, next) => {
  setLocals(req, res);
  next();
});

router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.redirect('/admin/login');
  });
});

// Only these fields are taken from the form
const readForm = (body = {}) => {
  const data = {};
  for (const field of ['name', 'price', 'category', 'image', 'description', 'stock']) {
    data[field] = typeof body[field] === 'string' ? body[field] : '';
  }
  return data;
};

// An empty stock box is left out, so a new product gets the default (10)
const toDocument = (values) => {
  const data = { ...values };
  if (data.stock.trim() === '') delete data.stock;
  return data;
};

const showForm = (res, { status = 200, id = null, values, errors = [] }) => {
  res.status(status).render('admin/product-form', {
    title: `${id ? 'Edit' : 'New'} product | COUGAR`,
    bodyClass: '',
    id, values, errors,
    categories: Product.CATEGORIES
  });
};

const messagesFrom = (err) => Object.values(err.errors).map((e) => e.message);

// Unknown or badly formed IDs show the 404 page
const findProduct = (id) => (mongoose.isObjectIdOrHexString(id) ? Product.findById(id) : null);

router.get('/products', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1, _id: -1 });
  res.render('admin/products', { title: 'Admin products | COUGAR', bodyClass: '', products });
});

router.get('/products/new', (req, res) => {
  showForm(res, { values: { ...readForm(), stock: '10' } });
});

router.post('/products', async (req, res) => {
  const values = readForm(req.body);
  try {
    await Product.create(toDocument(values));
  } catch (err) {
    if (err.name !== 'ValidationError') throw err; // goes to the 500 handler
    return showForm(res, { status: 422, values, errors: messagesFrom(err) });
  }
  req.flash('success', 'Product created');
  res.redirect('/admin/products'); // post/redirect/get
});

router.get('/products/:id/edit', async (req, res) => {
  const product = await findProduct(req.params.id);
  if (!product) return renderNotFound(res, 'Product not found');
  showForm(res, { id: product.id, values: product });
});

router.post('/products/:id', async (req, res) => {
  const { id } = req.params;
  if (!(await findProduct(id))) return renderNotFound(res, 'Product not found');

  const values = readForm(req.body);
  try {
    await Product.findByIdAndUpdate(id, toDocument(values), { runValidators: true });
  } catch (err) {
    // ValidationError: a rule failed. CastError: e.g. text typed as a price
    if (err.name !== 'ValidationError' && err.name !== 'CastError') throw err;
    // A CastError reports one field only, so check the whole form to list every message
    const check = err.errors ? err : new Product(toDocument(values)).validateSync();
    const errors = check ? messagesFrom(check) : [`Invalid value for ${err.path}`];
    return showForm(res, { status: 422, id, values, errors });
  }
  req.flash('success', 'Product updated');
  res.redirect('/admin/products');
});

router.post('/products/:id/delete', async (req, res) => {
  const { id } = req.params;
  const deleted = mongoose.isObjectIdOrHexString(id) ? await Product.findByIdAndDelete(id) : null;
  if (!deleted) return renderNotFound(res, 'Product not found');
  req.flash('success', 'Product deleted');
  res.redirect('/admin/products');
});

module.exports = router;
