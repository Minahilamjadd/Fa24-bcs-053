// Authentication routes
//   POST /api/auth/register  -> create an account (password is hashed with bcrypt)
//   POST /api/auth/login     -> check email + password, answer with a token (JWT)
//   GET  /api/auth/me        -> who am I? (protected: needs a valid token)
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { query } = require('../db');
const requireAuth = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errors');

const router = express.Router();

const NAME_RE = /^[A-Za-z][A-Za-z .'-]{1,49}$/;
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const MIN_PASSWORD = 6;
const MAX_PASSWORD = 72; // bcrypt only uses the first 72 bytes

// a real hash of a random word - used so a wrong email takes as long as a wrong password
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

function makeToken(user) {
  return jwt.sign(
    { sub: String(user.id), name: user.name, email: user.email },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

// never send password_hash back to the browser
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });

router.post('/register', asyncHandler(async (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  const details = {};
  if (!NAME_RE.test(name)) details.name = 'Enter your name (letters only, 2-50 characters).';
  if (!EMAIL_RE.test(email)) details.email = 'Enter a valid email address.';
  if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
    details.password = `Password must be ${MIN_PASSWORD}-${MAX_PASSWORD} characters.`;
  }
  if (Object.keys(details).length > 0) {
    return res.status(400).json({ error: 'Please fix the highlighted fields.', details });
  }

  const existing = await query('SELECT 1 FROM users WHERE email = $1', [email]);
  if (existing.rowCount > 0) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);   // 10 salt rounds
  const inserted = await query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
    [name, email, passwordHash]
  );
  const user = inserted.rows[0];
  res.status(201).json({ user: publicUser(user), token: makeToken(user) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const body = req.body || {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const result = await query('SELECT id, name, email, password_hash FROM users WHERE email = $1', [email]);
  const user = result.rows[0];
  const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);

  // same message for "no such email" and "wrong password" (do not help attackers)
  if (!user || !ok) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  res.status(200).json({ user: publicUser(user), token: makeToken(user) });
}));

router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const result = await query('SELECT id, name, email FROM users WHERE id = $1', [req.user.id]);
  if (result.rowCount === 0) {
    return res.status(401).json({ error: 'This account no longer exists.' });
  }
  res.status(200).json({ user: result.rows[0] });
}));

module.exports = router;
