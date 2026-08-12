# Auth Starter API — Express + SQLite + JWT + Swagger

Starter API otentikasi lengkap dan siap pakai untuk dijadikan dasar project apa pun: aplikasi kasir, absensi, booking, e-commerce, dan lain-lain.

**Cukup satu perintah untuk mulai:**
```bash
npm install
npm run seed
npm run dev
```
Dokumentasi interaktif langsung terbuka di **http://localhost:3000/api-docs** — bisa dicoba langsung dari browser.

---

## Fitur

- **Autentikasi lengkap**
  - Register user baru
  - Login
  - Logout (mencabut refresh token)
  - Ganti password
  - Profil user yang sedang login
- **JWT dua token (best practice)**
  - Access token (default 15 menit)
  - Refresh token (default 7 hari, tersimpan **hash** di database)
  - **Rotasi otomatis** — setiap refresh, token lama langsung dicabut (anti-replay)
- **Role-based access** — role `user` dan `admin` dengan contoh endpoint admin
- **SQLite** via `better-sqlite3` — tanpa setup database, satu file, langsung jalan
- **Swagger UI otomatis** di `/api-docs` dari komentar JSDoc di file route
- **Keamanan bawaan**
  - Validasi input (express-validator)
  - Rate limiting di endpoint auth (anti brute force)
  - Helmet (security headers) + CORS
  - Error handler terpusat & respons JSON konsisten
  - Password di-hash dengan bcrypt
- **Seed script** untuk membuat user admin pertama
- **Test otomatis** dengan test runner bawaan Node.js (tanpa dependency tambahan)

## Tech Stack

| Bagian | Teknologi |
| ------ | --------- |
| Runtime | Node.js (>= 18) |
| Framework | Express 4 |
| Database | SQLite (better-sqlite3) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Dokumentasi | swagger-jsdoc + swagger-ui-express |
| Validasi | express-validator |

## Persyaratan

- **Node.js 18 atau lebih baru** (direkomendasikan 20+)
- `better-sqlite3` memakai prebuilt binary — di Windows/macOS/Linux biasanya **tanpa perlu compiler**. Jika gagal, instalasi akan men-download binary secara otomatis.

## Instalasi & Menjalankan

```bash
# 1. Install dependency
npm install

# 2. Buat file environment
cp .env.example .env

# 3. (Opsional) Buat user admin
npm run seed

# 4. Jalankan mode development (auto-restart)
npm run dev
# atau mode production
npm start
```

Server berjalan di `http://localhost:3000`.

> **GANTI:** Jangan lupa mengisi `JWT_ACCESS_SECRET` dan `JWT_REFRESH_SECRET` di `.env` dengan string acak. Generate cepat:
> ```bash
> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
> ```

### Akun admin default hasil seed

```
Email    : admin@example.com
Password : admin123456
```

> **Catatan keamanan:** di `NODE_ENV=production`, seed **wajib** memakai `SEED_ADMIN_PASSWORD` dari environment (seed akan gagal jika tidak diset). Jangan pernah membiarkan nilai default di production. Ganti password segera setelah login pertama (endpoint `change-password`).

## Endpoint

| Metode | Endpoint | Deskripsi | Auth |
| ------ | -------- | --------- | ---- |
| POST | `/api/auth/register` | Daftar user baru | - |
| POST | `/api/auth/login` | Login, dapatkan token | - |
| POST | `/api/auth/refresh` | Perbarui token (rotasi) | - |
| POST | `/api/auth/logout` | Logout, cabut refresh token | - |
| POST | `/api/auth/change-password` | Ganti password | ✅ |
| GET | `/api/users/me` | Profil user login | ✅ |
| GET | `/api/users` | Daftar semua user | ✅ admin |
| GET | `/health` | Cek status server | - |
| GET | `/` | Info API | - |
| GET | `/api-docs` | Dokumentasi Swagger | - |

### Contoh Request (cURL)

**Register**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"rahasia123"}'
```

**Login**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"rahasia123"}'
```

**Akses endpoint protected**
```bash
curl http://localhost:3000/api/users/me \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

**Refresh token**
```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<REFRESH_TOKEN>"}'
```

**Ganti password**
```bash
curl -X POST http://localhost:3000/api/auth/change-password \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"oldPassword":"rahasia123","newPassword":"rahasia1234"}'
```

**Logout**
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<REFRESH_TOKEN>"}'
```

> Koleksi Postman siap pakai tersedia di `docs/postman_collection.json` — tinggal import dan isi variabel environment.

## Format Respons

Semua respons menggunakan format konsisten:

```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "created_at": "2026-01-01 08:00:00"
    },
    "tokens": {
      "accessToken": "eyJhbGciOi...",
      "refreshToken": "eyJhbGciOi..."
    }
  }
}
```

Error:

```json
{
  "success": false,
  "message": "Email atau password salah"
}
```

## Struktur Folder

```
auth-starter-api/
├── docs/
│   └── postman_collection.json   # koleksi Postman siap import
├── src/
│   ├── server.js                 # entry point (jalankan server)
│   ├── app.js                    # setup express, middleware global, mount routes
│   ├── config/
│   │   ├── env.js                # baca konfigurasi dari .env
│   │   └── db.js                 # koneksi SQLite + skema tabel
│   ├── middlewares/
│   │   ├── auth.js               # authenticate + authorize(role)
│   │   ├── errorHandler.js       # notFound + error handler terpusat
│   │   ├── rateLimit.js          # rate limiter
│   │   └── validate.js           # cek hasil express-validator
│   ├── modules/
│   │   ├── auth/                 # routes, controller, service, validation
│   │   └── user/                 # routes, controller, service
│   ├── swagger/
│   │   └── index.js              # definisi OpenAPI + komponen skema
│   └── utils/
│       ├── ApiError.js           # helper error dengan status code
│       ├── asyncHandler.js       # wrapper untuk async route
│       └── jwt.js                # sign/verify token + hashing refresh token
├── test/
│   └── auth.test.js              # test otomatis alur auth
├── .env.example
├── .gitignore
└── package.json
```

## Menambah Modul Baru (Panduan)

Pola pengembangan jelas dan konsisten. Contoh ingin menambah modul `product`:

1. Buat `src/modules/product/product.routes.js` — definisikan route + dokumentasi JSDoc `@openapi`
2. Buat `src/modules/product/product.controller.js` — terima request, panggil service
3. Buat `src/modules/product/product.service.js` — logika bisnis + query database
4. Mount di `src/app.js`:
   ```js
   const productRoutes = require('./modules/product/product.routes');
   app.use('/api/products', productRoutes);
   ```

Dokumentasi Swagger otomatis muncul karena swagger-jsdoc membaca file `*.routes.js`.

## Menjalankan Test

```bash
npm test
```

Test memakai test runner bawaan Node.js (`node:test`) — tidak butuh dependency tambahan. Cakupan: register, validasi, login, token, refresh + rotasi, reuse token, logout, ganti password, role admin, 404.

## Menambahkan Role Baru

Role disimpan sebagai kolom `role` di tabel `users` (default `user`). Untuk menambah role `staff`:

1. Gunakan langsung di middleware: `authorize('admin', 'staff')`
2. Saat membuat user dengan role khusus, atur kolom `role` (contoh pada `seed.js`).

## Lisensi

MIT — bebas digunakan, dimodifikasi, dan dijual kembali untuk project sendiri maupun klien.

---

Dibuat dengan 💚 untuk membantu developer Indonesia memulai project lebih cepat.
