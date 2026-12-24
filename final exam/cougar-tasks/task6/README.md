# COUGAR – Express, EJS and MongoDB

- **Name:** Minahil Amjad
- **Roll number:** FA24-BCS-053
- **N** = 53, **P** = 11 (seeded products), **S** = 5 (products per page), **L** = 7 (low-stock limit)

## How to run
1. Start MongoDB.
2. Copy `.env.example` to `.env` and set:
   - `PORT` – server port (3000 if not set)
   - `MONGO_URI` – MongoDB connection string
   - `ADMIN_PASSWORD` – password for the admin panel
   - `SESSION_SECRET` – any long random text
3. `npm install`
4. `npm run seed`
5. `npm start`, then open http://localhost:3000

## Routes
| Route | What it does |
|---|---|
| `GET /` | Home page with search, category filter, sort and pagination |
| `GET /products/:id` | Product details (404 if not found) |
| `GET /admin/login` | Admin login form |
| `POST /admin/login` | Checks the password (401 if wrong) |
| `POST /admin/logout` | Destroys the session |
| `GET /admin/products` | Table of all products |
| `GET /admin/products/new` | New product form |
| `POST /admin/products` | Creates a product (422 if invalid) |
| `GET /admin/products/:id/edit` | Edit product form |
| `POST /admin/products/:id` | Updates a product (422 if invalid) |
| `POST /admin/products/:id/delete` | Deletes a product |
| anything else | 404 page |

## Files changed since "final: baseline copy"
- Added `.env.example`
- Added `.gitignore`
- Added `app.js`
- Added `config.js`
- Removed `index.html`
- Added `middleware/auth.js`
- Added `middleware/errors.js`
- Added `models/Product.js`
- Added `package-lock.json`
- Added `package.json`
- Removed `product.html`
- Moved `css/style.css` to `public/css/style.css`
- Moved `images/belt.svg` to `public/images/belt.svg`
- Moved `images/coat.svg` to `public/images/coat.svg`
- Moved `images/dress.svg` to `public/images/dress.svg`
- Moved `images/fragrance.svg` to `public/images/fragrance.svg`
- Moved `images/hero-kids.svg` to `public/images/hero-kids.svg`
- Moved `images/hero-men.svg` to `public/images/hero-men.svg`
- Moved `images/hero-women.svg` to `public/images/hero-women.svg`
- Moved `images/hoodie.svg` to `public/images/hoodie.svg`
- Moved `images/jacket.svg` to `public/images/jacket.svg`
- Moved `images/jeans.svg` to `public/images/jeans.svg`
- Moved `images/polo.svg` to `public/images/polo.svg`
- Moved `images/promo.svg` to `public/images/promo.svg`
- Moved `images/scarf.svg` to `public/images/scarf.svg`
- Moved `images/shirt.svg` to `public/images/shirt.svg`
- Moved `images/sneakers.svg` to `public/images/sneakers.svg`
- Moved `images/sunglasses.svg` to `public/images/sunglasses.svg`
- Moved `images/sweater.svg` to `public/images/sweater.svg`
- Moved `images/trousers.svg` to `public/images/trousers.svg`
- Moved `images/tshirt.svg` to `public/images/tshirt.svg`
- Moved `images/wallet.svg` to `public/images/wallet.svg`
- Moved `vendor/bootstrap-icons.min.css` to `public/vendor/bootstrap-icons.min.css`
- Moved `vendor/bootstrap.bundle.min.js` to `public/vendor/bootstrap.bundle.min.js`
- Moved `vendor/bootstrap.min.css` to `public/vendor/bootstrap.min.css`
- Moved `vendor/fonts/bootstrap-icons.woff` to `public/vendor/fonts/bootstrap-icons.woff`
- Moved `vendor/fonts/bootstrap-icons.woff2` to `public/vendor/fonts/bootstrap-icons.woff2`
- Added `routes/admin.js`
- Added `routes/shop.js`
- Added `seed.js`
- Added `views/admin/login.ejs`
- Added `views/admin/product-form.ejs`
- Added `views/admin/products.ejs`
- Added `views/error.ejs`
- Added `views/index.ejs`
- Added `views/not-found.ejs`
- Added `views/partials/admin-bar.ejs`
- Added `views/partials/collection.ejs`
- Added `views/partials/footer.ejs`
- Added `views/partials/header.ejs`
- Added `views/partials/landing.ejs`
- Added `views/partials/product-card.ejs`
- Added `views/product.ejs`
- Changed `README.md`
- Removed `Assignment2_minahilamjad_fa24-bcs-053.pdf` (replaced by the exam PDF)
- Added `FA24-BCS-053-final.pdf`

## AI tools used
- Claude (Anthropic)
