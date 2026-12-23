# Cougar server - how to run it

Node.js + Express REST API, using a **PostgreSQL** database.

## What you need

- **Node.js 18 or newer** (check with `node -v`)
- **PostgreSQL 13 or newer**, running on your computer (port 5432)

## Run it

```
cd assignment-4/server
npm install
npm start
```

Open http://localhost:3000 (website) or http://localhost:3000/api/products (API).

When it starts you should see:

```
[db] created database "cougar"
[db] ready - 56 products in the database
Cougar store is running:  http://localhost:3000
```

## What database it expects

| Item | Value |
|------|-------|
| Database system | PostgreSQL |
| Database name | `cougar` (created automatically if it does not exist) |
| Default login used | user `postgres`, password `postgres`, host `127.0.0.1`, port `5432` |
| Tables | `users`, `products`, `orders`, `order_items` (created automatically) |
| Data | the 56 products from `seed/products.json` are inserted on every start (existing ones are updated, nothing is duplicated) |

### If your PostgreSQL password is different

1. Copy the settings file:

   Windows (Command Prompt):
   ```
   copy .env.example .env
   ```
   Mac / Linux:
   ```
   cp .env.example .env
   ```
2. Open `.env` and change the password in this line (use the password you chose when you installed PostgreSQL):
   ```
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/cougar
   ```
3. Run `npm start` again.

### No PostgreSQL installed? Use Docker (one command)

```
docker run --name cougar-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16
```

Then `npm start` works with the default settings. (Stop it later with `docker stop cougar-pg`, start again with `docker start cougar-pg`.)

## Settings (`.env`)

| Name | Meaning | Default |
|------|---------|---------|
| `PORT` | port of the server | `3000` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@127.0.0.1:5432/cougar` |
| `JWT_SECRET` | secret used to sign login tokens | a built-in development value (fine for coursework; set your own for real use) |
| `JWT_EXPIRES_IN` | how long a login lasts | `7d` |

If you change `PORT` and open the pages from another tool (like Live Server), also change `3000` at the top of `frontend/js/api.js`.

## Commands

| Command | What it does |
|---------|--------------|
| `npm start` | start the server |
| `npm run dev` | start the server and restart it when a file changes |
| `npm test` | run 25 checks against the running server (register, login, orders, status codes...) |

## Try the API

Browser: http://localhost:3000/api/products and http://localhost:3000/api/products/men-4

Postman / Thunder Client / curl:

```
curl http://localhost:3000/api/products/men-4
```

Register, login, then place an order (replace TOKEN with the token you got back):

```
curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d "{\"name\":\"Minahil Amjad\",\"email\":\"minahil@example.com\",\"password\":\"secret123\"}"
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"minahil@example.com\",\"password\":\"secret123\"}"
curl -X POST http://localhost:3000/api/orders -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN" -d "{\"items\":[{\"id\":\"men-4\",\"qty\":2}]}"
```

## Problems?

| Message | Fix |
|---------|-----|
| `PostgreSQL is not running` | Start PostgreSQL (or the Docker container) and run `npm start` again |
| `PostgreSQL rejected the username/password` | Fix the password in `.env` (see above) |
| `Port 3000 is already in use` | Close the other program, or set `PORT=3001` in `.env` |
| Website shows "Cannot reach the server" | The server is not running. Run `npm start` and open http://localhost:3000 |
