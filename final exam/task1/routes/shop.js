const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('index', { title: 'COUGAR | Fashion for Men, Women & Kids', bodyClass: 'is-home' });
});

router.get('/products/:id', (req, res) => {
  res.render('product', { title: 'Zip Bomber Jacket | COUGAR', bodyClass: '' });
});

module.exports = router;
