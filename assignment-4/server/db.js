// db.js - PostgreSQL connection, table creation and product seeding.
const fs = require('fs');
const path = require('path');
const { Pool, Client } = require('pg');
const config = require('./config');

const pool = new Pool({ connectionString: config.databaseUrl });

// A pool emits 'error' if an idle connection drops. Without a handler Node would crash.
pool.on('error', (err) => console.error('[db] idle client error:', err.message));

// Small helper used by the routes: query('SELECT ...', [params])
const query = (text, params) => pool.query(text, params);

// Creates the database (for example "cougar") if it does not exist yet.
// If this is not allowed (hosted database, limited user) we just skip it:
// the next step will then show the real problem, if there is one.
async function ensureDatabase() {
  try {
    const url = new URL(config.databaseUrl);
    const dbName = decodeURIComponent(url.pathname.slice(1));
    if (!dbName) return;
    url.pathname = '/postgres'; // the default maintenance database
    const admin = new Client({ connectionString: url.toString() });
    await admin.connect();
    try {
      const found = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
      if (found.rowCount === 0) {
        await admin.query(`CREATE DATABASE "${dbName.replace(/"/g, '""')}"`);
        console.log(`[db] created database "${dbName}"`);
      }
    } finally {
      await admin.end();
    }
  } catch (err) {
    /* ignore - see comment above */
  }
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(50)  NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS products (
    id         VARCHAR(20)  PRIMARY KEY,
    name       VARCHAR(120) NOT NULL,
    image      VARCHAR(200) NOT NULL,
    section    VARCHAR(20)  NOT NULL,
    price      INTEGER      NOT NULL CHECK (price >= 0),
    discount   INTEGER      NOT NULL DEFAULT 0,
    sale_price INTEGER      NOT NULL CHECK (sale_price >= 0),
    colors     JSONB        NOT NULL DEFAULT '[]',
    position   INTEGER      NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS orders (
    id            SERIAL PRIMARY KEY,
    user_id       INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    customer_name VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL,
    phone         VARCHAR(30),
    address       VARCHAR(200),
    total         INTEGER      NOT NULL CHECK (total >= 0),
    status        VARCHAR(20)  NOT NULL DEFAULT 'placed',
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id         SERIAL PRIMARY KEY,
    order_id   INTEGER      NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id VARCHAR(20)  NOT NULL REFERENCES products(id),
    name       VARCHAR(120) NOT NULL,
    price      INTEGER      NOT NULL,
    qty        INTEGER      NOT NULL CHECK (qty > 0)
  );
`;

// Inserts (or updates) every product from seed/products.json.
async function seedProducts() {
  const file = path.join(__dirname, 'seed', 'products.json');
  const products = JSON.parse(fs.readFileSync(file, 'utf8'));

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      await client.query(
        `INSERT INTO products (id, name, image, section, price, discount, sale_price, colors, position)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name, image = EXCLUDED.image, section = EXCLUDED.section,
           price = EXCLUDED.price, discount = EXCLUDED.discount, sale_price = EXCLUDED.sale_price,
           colors = EXCLUDED.colors, position = EXCLUDED.position`,
        [p.id, p.name, p.image, p.section, p.price, p.discount, p.salePrice, JSON.stringify(p.colors), i]
      );
    }
    await client.query('COMMIT');
    return products.length;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// Called once when the server starts.
async function initDb() {
  await ensureDatabase();
  await pool.query(SCHEMA);
  const count = await seedProducts();
  console.log(`[db] ready - ${count} products in the database`);
}

module.exports = { pool, query, initDb };
