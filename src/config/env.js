require('dotenv').config();
const path = require('path');

const DEFAULT_ACCESS_SECRET = 'isi-dengan-secret-acak-panjang-untuk-access-token';
const DEFAULT_REFRESH_SECRET = 'isi-dengan-secret-acak-panjang-lain-untuk-refresh-token';

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 3000,
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  TRUST_PROXY: process.env.TRUST_PROXY === 'true',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || DEFAULT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || DEFAULT_REFRESH_SECRET,
  ACCESS_TOKEN_TTL: process.env.ACCESS_TOKEN_TTL || '15m',
  REFRESH_TOKEN_TTL_DAYS: Number(process.env.REFRESH_TOKEN_TTL_DAYS) || 7,
  DB_PATH: process.env.DB_PATH || path.join(__dirname, '../../data/app.db'),
};

if (env.NODE_ENV === 'production') {
  if (env.JWT_ACCESS_SECRET === DEFAULT_ACCESS_SECRET || env.JWT_REFRESH_SECRET === DEFAULT_REFRESH_SECRET) {
    throw new Error('JWT_ACCESS_SECRET dan JWT_REFRESH_SECRET WAJIB diisi sendiri di production. Lihat .env.example.');
  }
}

module.exports = env;
