// config.js - reads settings from the .env file (or the system environment).
// Every setting has a default so the server can start even without a .env file.
require('dotenv').config();

const config = {
  port: Number(process.env.PORT) || 3000,

  // PostgreSQL connection string:  postgresql://USER:PASSWORD@HOST:PORT/DATABASE
  databaseUrl:
    process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:5432/cougar',

  // Secret used to sign login tokens (JWT). Set your own long random text in .env for real use.
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};

module.exports = config;
