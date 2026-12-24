const express = require('express');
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

router.get('/products', (req, res) => {
  res.render('admin/products', { title: 'Admin products | COUGAR', bodyClass: '' });
});

module.exports = router;
