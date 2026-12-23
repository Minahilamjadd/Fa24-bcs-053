// server.js - starts the Cougar store backend (Express + PostgreSQL).
const path = require('path');
const express = require('express');
const cors = require('cors');

const config = require('./config');
const { initDb } = require('./db');
const requestLogger = require('./middleware/logger');
const { apiNotFound, errorHandler } = require('./middleware/errors');

const app = express();
app.set('etag', false);       // always send a fresh 200 answer (easier to see in the Network tab)

// ---------- middleware (runs in this order for every request) ----------
app.use(cors());              // lets the frontend call the API even from another port (Live Server)
app.use(requestLogger);       // custom middleware: log every request
app.use(express.json());      // reads JSON request bodies into req.body

// ---------- REST API ----------
app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.use('/api/products', require('./routes/products'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api', apiNotFound); // unknown /api/... address -> 404 JSON

// ---------- the website itself (../frontend) ----------
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---------- errors (must be last) ----------
app.use(errorHandler);

// ---------- start ----------
async function start() {
  await initDb();
  const server = app.listen(config.port, () => {
    console.log(`Cougar store is running:  http://localhost:${config.port}`);
    console.log(`API example:              http://localhost:${config.port}/api/products`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\nPort ${config.port} is already in use. Close the other program, or set PORT=3001 in server/.env`);
    } else {
      console.error(err.message);
    }
    process.exit(1);
  });
}

start().catch((err) => {
  const dbName = (() => { try { return new URL(config.databaseUrl).pathname.slice(1); } catch (e) { return 'cougar'; } })();
  console.error('\nCould not start the server.');
  if (err.code === 'ECONNREFUSED' || (err.errors && err.errors.some((e) => e.code === 'ECONNREFUSED'))) {
    console.error('PostgreSQL is not running (or not on the host/port in DATABASE_URL).');
    console.error('Start PostgreSQL and try again.');
  } else if (err.code === '28P01') {
    console.error('PostgreSQL rejected the username/password.');
    console.error('Open server/.env and fix DATABASE_URL (postgresql://USER:PASSWORD@127.0.0.1:5432/' + dbName + ').');
  } else if (err.code === '3D000') {
    console.error(`The database "${dbName}" does not exist and could not be created automatically.`);
    console.error(`Create it by hand:  createdb ${dbName}`);
  } else {
    console.error(err.message || err);
  }
  process.exit(1);
});
