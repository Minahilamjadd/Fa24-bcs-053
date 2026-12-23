# Assignment 4 - Real Backend, Real Database, User Accounts

**Same reference site as Assignment 2:** Cougar (https://cougar.com.pk/). The store is still my fictional store modeled on it.

In Assignment 3 the products came from a local `products.json` file. Now there is a real server and a real database:

- **Backend:** Node.js + Express (REST API)
- **Database:** PostgreSQL
- **Passwords:** hashed with bcrypt (never stored as plain text)
- **Login:** token based (JWT)
- **Frontend:** my Assignment 3 pages, now using `fetch()` to call the API, plus Login and Register pages

## How to run (3 steps)

You need **Node.js 18 or newer** and **PostgreSQL** installed and running. (No PostgreSQL? See `server/README.md` - there is a one-line Docker option.)

```
cd assignment-4/server
npm install
npm start
```

Then open **http://localhost:3000** in the browser. That is it.

- On the first start the server creates the database `cougar`, creates the tables and puts the 56 products in. Nothing to do by hand.
- If your PostgreSQL password is not `postgres`, copy `server/.env.example` to `server/.env` and fix the password in `DATABASE_URL`. Details are in `server/README.md`.
- Open the site through `http://localhost:3000` (the server also serves the frontend, so there are no CORS problems).

Optional - check that the whole API works (server must be running in another terminal):

```
cd assignment-4/server
npm test
```

## What was added

| Requirement | Where |
|-------------|-------|
| `GET /api/products` | `server/routes/products.js` - all products from PostgreSQL (also `?section=men`) |
| `GET /api/products/:id` | `server/routes/products.js` - one product, or `404` if it does not exist |
| `POST /api/auth/register` | `server/routes/auth.js` - validates input, hashes the password with bcrypt, saves the user, returns `201` + token |
| `POST /api/auth/login` | `server/routes/auth.js` - checks the password, returns `200` + token, or `401` |
| Token authentication protecting routes | `server/middleware/auth.js` (`requireAuth`) protects `POST /api/orders`, `GET /api/orders` and `GET /api/auth/me` |
| `POST /api/orders` | `server/routes/orders.js` - takes the cart, the server looks up the real prices, saves the order + items for the logged-in user, returns `201` |
| Status codes | `200`, `201`, `400`, `401`, `404`, `409` (email already used), `500` |
| Custom middleware | `server/middleware/logger.js` (request logger) and `server/middleware/auth.js` (token check). Also `server/middleware/errors.js` (404 for unknown API routes + one error handler) |
| Frontend uses the API | `frontend/js/api.js` (one `fetch` helper), `frontend/js/shop.js` (products), `frontend/js/checkout.js` (place order) |
| Login / Register pages | `frontend/login.html`, `frontend/register.html`, `frontend/js/auth-pages.js` |

## API summary

| Method and address | Login needed? | Success | Errors |
|--------------------|:---:|---------|--------|
| `GET /api/products` | no | `200` list of products | - |
| `GET /api/products/:id` | no | `200` one product | `404` |
| `POST /api/auth/register` | no | `201` `{ user, token }` | `400` bad input, `409` email exists |
| `POST /api/auth/login` | no | `200` `{ user, token }` | `400` missing fields, `401` wrong email/password |
| `GET /api/auth/me` | **yes** | `200` `{ user }` | `401` |
| `POST /api/orders` | **yes** | `201` the new order | `400` bad cart, `401` not logged in |
| `GET /api/orders` | **yes** | `200` my orders | `401` |

A logged-in request sends the header `Authorization: Bearer <token>`.

## Folder structure

```
assignment-4/
  README.md
  server/                  backend (see server/README.md)
    server.js              starts Express, connects the middleware and routes
    config.js  db.js       settings, PostgreSQL connection, tables, product seeding
    middleware/            logger.js, auth.js, errors.js
    routes/                products.js, auth.js, orders.js
    seed/products.json     the 56 products, copied into the database on start
    test/api.test.js       checks every endpoint and status code
    .env.example           settings template
  frontend/                my Assignment 3 site, now using the API
    index.html  product.html  cart.html  login.html  register.html
    js/                    api.js  shop.js  checkout.js  cart.js  auth-pages.js
    css/  vendor/  images/
  assignment4_minahilamjad_fa24-bcs-053-B.pdf   completion report
```

## Notes

- `products.json` is no longer read by the website. It only lives in `server/seed/` to fill the database the first time.
- The cart is still kept in the browser (`localStorage`) until the order is placed. Placing an order needs a login; if you are not logged in, the cart page asks you to log in or register and keeps your cart.
- The browser sends only product ids and quantities. The server reads the prices from the database itself, so a price cannot be changed by editing the request.
- Passwords need at least 6 characters. Emails are stored in lower case.
- Other fix from Assignment 3: quantity is limited to 1-99 per product.
