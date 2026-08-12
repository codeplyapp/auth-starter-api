const bcrypt = require('bcryptjs');
const db = require('../../config/db');
const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');
const {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../../utils/jwt');

const findByEmailStmt = db.prepare('SELECT * FROM users WHERE email = ?');
const findByIdStmt = db.prepare(
  'SELECT id, name, email, role, created_at FROM users WHERE id = ?'
);
const insertUserStmt = db.prepare(
  'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)'
);
const insertRefreshStmt = db.prepare(
  'INSERT INTO refresh_tokens (token_hash, user_id, expires_at) VALUES (?, ?, ?)'
);
const findRefreshStmt = db.prepare(
  'SELECT * FROM refresh_tokens WHERE token_hash = ?'
);
const revokeRefreshStmt = db.prepare(
  'UPDATE refresh_tokens SET revoked = 1 WHERE id = ?'
);
const revokeAllUserRefreshStmt = db.prepare(
  'UPDATE refresh_tokens SET revoked = 1 WHERE user_id = ? AND revoked = 0'
);
const updatePasswordStmt = db.prepare(
  'UPDATE users SET password = ? WHERE id = ?'
);

function toPublic(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
  };
}

function issueTokens(user) {
  const accessToken = signAccessToken(user);
  const { token: refreshToken } = signRefreshToken(user);
  const expiresAt = new Date(
    Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  insertRefreshStmt.run(hashToken(refreshToken), user.id, expiresAt);

  return { accessToken, refreshToken };
}

async function register({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  if (findByEmailStmt.get(normalizedEmail)) {
    throw ApiError.conflict('Email sudah terdaftar');
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const { lastInsertRowid } = insertUserStmt.run(
    name.trim(),
    normalizedEmail,
    hashedPassword,
    'user'
  );

  const user = findByIdStmt.get(lastInsertRowid);
  return { user, tokens: issueTokens(user) };
}

async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const row = findByEmailStmt.get(normalizedEmail);

  if (!row || !(await bcrypt.compare(password, row.password))) {
    throw ApiError.unauthorized('Email atau password salah');
  }

  const user = findByIdStmt.get(row.id);
  return { user, tokens: issueTokens(user) };
}

async function refresh(rawToken) {
  let payload;
  try {
    payload = verifyRefreshToken(rawToken);
  } catch (err) {
    throw ApiError.unauthorized('Refresh token tidak valid atau sudah kadaluarsa');
  }

  const row = findRefreshStmt.get(hashToken(rawToken));
  if (!row || row.revoked) {
    throw ApiError.unauthorized('Refresh token sudah tidak berlaku');
  }
  if (new Date(row.expires_at) < new Date()) {
    throw ApiError.unauthorized('Refresh token sudah kadaluarsa');
  }

  const user = findByIdStmt.get(payload.sub);
  if (!user) {
    throw ApiError.unauthorized('User tidak ditemukan');
  }

  revokeRefreshStmt.run(row.id);
  return { user, tokens: issueTokens(user) };
}

async function logout(rawToken) {
  let payload;
  try {
    payload = verifyRefreshToken(rawToken);
  } catch (err) {
    throw ApiError.unauthorized('Refresh token tidak valid atau sudah kadaluarsa');
  }

  const row = findRefreshStmt.get(hashToken(rawToken));
  if (row) {
    revokeRefreshStmt.run(row.id);
  }

  return { userId: payload.sub };
}

async function changePassword(userId, { oldPassword, newPassword }) {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!row) {
    throw ApiError.notFound('User tidak ditemukan');
  }

  const isMatch = await bcrypt.compare(oldPassword, row.password);
  if (!isMatch) {
    throw ApiError.badRequest('Password lama tidak sesuai');
  }

  if (oldPassword === newPassword) {
    throw ApiError.badRequest('Password baru harus berbeda dari password lama');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  updatePasswordStmt.run(hashedPassword, userId);
  revokeAllUserRefreshStmt.run(userId);

  return { userId };
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  changePassword,
};
