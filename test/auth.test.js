const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'auth-starter-test-'));
process.env.DB_PATH = path.join(tmpDir, 'test.db');
process.env.JWT_ACCESS_SECRET = 'test-access-secret-1234567890';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-1234567890';

const app = require('../src/app');

let server;
let baseUrl;
let adminTokens;
let userTokens;

function request(method, url, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${baseUrl}${url}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
}

before(async () => {
  server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  const db = require('../src/config/db');
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('health endpoint berjalan', async () => {
  const res = await request('GET', '/health');
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.strictEqual(body.status, 'ok');
});

test('register user baru berhasil', async () => {
  const res = await request('POST', '/api/auth/register', {
    body: {
      name: 'Budi Santoso',
      email: 'budi@example.com',
      password: 'rahasia123',
    },
  });
  assert.strictEqual(res.status, 201);
  const body = await res.json();
  assert.strictEqual(body.success, true);
  assert.strictEqual(body.data.user.email, 'budi@example.com');
  assert.strictEqual(body.data.user.role, 'user');
  assert.ok(body.data.tokens.accessToken);
  assert.ok(body.data.tokens.refreshToken);
});

test('register dengan email sama ditolak (409)', async () => {
  const res = await request('POST', '/api/auth/register', {
    body: {
      name: 'Budi Lagi',
      email: 'budi@example.com',
      password: 'rahasia123',
    },
  });
  assert.strictEqual(res.status, 409);
});

test('register validasi gagal (400)', async () => {
  const res = await request('POST', '/api/auth/register', {
    body: { name: 'x', email: 'bukan-email', password: '123' },
  });
  assert.strictEqual(res.status, 400);
  const body = await res.json();
  assert.ok(Array.isArray(body.details));
  assert.ok(body.details.length > 0);
});

test('login dengan password salah ditolak (401)', async () => {
  const res = await request('POST', '/api/auth/login', {
    body: { email: 'budi@example.com', password: 'password-salah' },
  });
  assert.strictEqual(res.status, 401);
});

test('login berhasil mengembalikan token', async () => {
  const res = await request('POST', '/api/auth/login', {
    body: { email: 'budi@example.com', password: 'rahasia123' },
  });
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  userTokens = body.data.tokens;
  assert.ok(userTokens.accessToken);
  assert.ok(userTokens.refreshToken);
});

test('profil tanpa token ditolak (401)', async () => {
  const res = await request('GET', '/api/users/me');
  assert.strictEqual(res.status, 401);
});

test('profil dengan token berhasil (200)', async () => {
  const res = await request('GET', '/api/users/me', {
    token: userTokens.accessToken,
  });
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.strictEqual(body.data.user.email, 'budi@example.com');
});

test('akses /api/users oleh user biasa ditolak (403)', async () => {
  const res = await request('GET', '/api/users', {
    token: userTokens.accessToken,
  });
  assert.strictEqual(res.status, 403);
});

test('refresh token berjalan dengan rotasi', async () => {
  const res = await request('POST', '/api/auth/refresh', {
    body: { refreshToken: userTokens.refreshToken },
  });
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.ok(body.data.tokens.accessToken);
  assert.ok(body.data.tokens.refreshToken);
  assert.notStrictEqual(
    body.data.tokens.refreshToken,
    userTokens.refreshToken,
    'refresh token lama harus dirotasi (baru tidak boleh sama)'
  );
  userTokens = body.data.tokens;
});

test('refresh token yang sudah dipakai ulang ditolak (401)', async () => {
  const res = await request('POST', '/api/auth/refresh', {
    body: { refreshToken: userTokens.refreshToken },
  });
  assert.strictEqual(res.status, 200);
  const oldToken = userTokens.refreshToken;
  const nextRes = await request('POST', '/api/auth/refresh', {
    body: { refreshToken: oldToken },
  });
  assert.strictEqual(nextRes.status, 401, 'token lama yang sudah dirotasi harus ditolak');
});

test('logout mencabut refresh token', async () => {
  const res = await request('POST', '/api/auth/logout', {
    body: { refreshToken: userTokens.refreshToken },
  });
  assert.strictEqual(res.status, 200);

  const refreshRes = await request('POST', '/api/auth/refresh', {
    body: { refreshToken: userTokens.refreshToken },
  });
  assert.strictEqual(refreshRes.status, 401, 'refresh token setelah logout harus ditolak');
});

test('ganti password berhasil', async () => {
  const loginRes = await request('POST', '/api/auth/login', {
    body: { email: 'budi@example.com', password: 'rahasia123' },
  });
  const tokens = (await loginRes.json()).data.tokens;

  const changeRes = await request('POST', '/api/auth/change-password', {
    token: tokens.accessToken,
    body: { oldPassword: 'rahasia123', newPassword: 'rahasia456' },
  });
  assert.strictEqual(changeRes.status, 200);

  const oldLogin = await request('POST', '/api/auth/login', {
    body: { email: 'budi@example.com', password: 'rahasia123' },
  });
  assert.strictEqual(oldLogin.status, 401, 'password lama tidak boleh dipakai lagi');

  const newLogin = await request('POST', '/api/auth/login', {
    body: { email: 'budi@example.com', password: 'rahasia456' },
  });
  assert.strictEqual(newLogin.status, 200);
});

test('admin bisa lihat daftar user', async () => {
  const adminRes = await request('POST', '/api/auth/register', {
    body: {
      name: 'Admin Test',
      email: 'admin@example.com',
      password: 'admin123456',
    },
  });
  assert.strictEqual(adminRes.status, 201);

  const db = require('../src/config/db');
  db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(
    'admin@example.com'
  );

  const loginRes = await request('POST', '/api/auth/login', {
    body: { email: 'admin@example.com', password: 'admin123456' },
  });
  adminTokens = (await loginRes.json()).data.tokens;

  const res = await request('GET', '/api/users', {
    token: adminTokens.accessToken,
  });
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.ok(body.data.users.length >= 1);
});

test('route tidak dikenal mengembalikan 404', async () => {
  const res = await request('GET', '/api/xyz');
  assert.strictEqual(res.status, 404);
});
