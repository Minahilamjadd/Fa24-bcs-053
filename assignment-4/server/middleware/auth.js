// Custom middleware #2 - authentication check (token based, Lecture 25).
// The browser sends:   Authorization: Bearer <token>
// If the token is missing or wrong we stop here and answer 401 Unauthorized.
// If it is valid we put the user's id on req.user and call next().
const jwt = require('jsonwebtoken');
const config = require('../config');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Please log in first (missing token).' });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = { id: Number(payload.sub), name: payload.name, email: payload.email };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Your login is invalid or has expired. Please log in again.' });
  }
}

module.exports = requireAuth;
