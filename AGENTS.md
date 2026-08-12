# AGENTS.md

## Ringkasan

Starter API autentikasi Express 4 + SQLite (better-sqlite3) + JWT. JavaScript CommonJS biasa, tanpa build step, tanpa TypeScript. Semua string dan komentar menghadap user dalam **Bahasa Indonesia** — pertahankan konvensi itu untuk kode baru.

## Perintah

```bash
npm install        # butuh Node >= 18 (better-sqlite3 memakai binary prebuilt)
npm run seed       # idempotent; membuat admin@example.com / admin123456 jika belum ada
npm run dev        # nodemon src/server.js
npm start          # production
npm test           # node --test (runner bawaan Node, tanpa dep tambahan) -> 15 test
```

Tidak ada tooling lint, formatter, atau typecheck. Tidak ada CI.

## Arsitektur

- Entry: `src/server.js` -> `src/app.js` (setup Express, middleware, mount route).
- Modul terletak di `src/modules/<nama>/` dengan pola tetap 4 file:
  `<nama>.routes.js`, `<nama>.controller.js`, `<nama>.service.js`, `<nama>.validation.js`.
- Controller memanggil service (logika bisnis + SQL), route merangkai validasi/middleware, service melempar `ApiError` (dari `src/utils/ApiError.js`: `badRequest`, `unauthorized`, `forbidden`, `notFound`, `conflict`).
- Controller async WAJIB dibungkus `asyncHandler` (`src/utils/asyncHandler.js`).
- **Menambah modul = 2 langkah**: buat file-file-nya, lalu mount router secara manual di `src/app.js` (contoh `app.use('/api/products', productRoutes)`).
- Swagger dibuat saat startup dari komentar JSDoc `@openapi` di `*.routes.js` (glob: `./src/modules/**/*.routes.js`). Endpoint baru hanya muncul di `/api-docs` jika didokumentasikan di file route. Komponen schema didefinisikan di `src/swagger/index.js`.

## Model auth

- JWT ganda: access token (default 15m) + refresh token (default 7d). Refresh token disimpan **hash SHA-256** di tabel `refresh_tokens` dan **dirotasi setiap refresh** (yang lama dicabut) — jangan rusak perilaku anti-replay ini.
- Middleware di `src/middlewares/auth.js`: `authenticate` (mengisi `req.user`) dan `authorize(...roles)` (misal `authorize('admin')`).
- Rate limit (`src/middlewares/rateLimit.js`): `authLimiter` (20/15menit) di register/login, `generalLimiter` (100/15menit) diterapkan global. Simpan endpoint auth baru di bawah `authLimiter`.

## Database

- Satu file SQLite di `data/app.db` (override dengan env `DB_PATH`). Mode WAL.
- Schema dibuat `CREATE TABLE IF NOT EXISTS` saat require di `src/config/db.js` — **tidak ada migrasi**. Mengubah tabel tidak mengubah file DB yang sudah ada; hapus `data/app.db` untuk membuat ulang. `data/` masuk .gitignore.
- `src/config/db.js` adalah modul singleton yang dibagi bersama — hanya ditutup di test. Waspadai require ganda dengan env berbeda (`require` di-cache).
- Default environment berasal dari `src/config/env.js`; pada `NODE_ENV=production` ia **melempar error saat startup** jika JWT secret masih nilai placeholder bawaan.

## Test

- `test/auth.test.js` menjalankan 15 test terhadap server HTTP in-memory di port ephemeral (tanpa layanan eksternal).
- **Pola kritis**: test mengeset `DB_PATH` (dir temp) dan JWT secret sebagai `process.env` *sebelum* `require('../src/app')`. File test baru wajib meniru urutan ini atau akan memakai `data/app.db` asli. Jangan pernah menjalankan test terhadap file DB asli.
- Menjalankan `npm test` saat dev server sudah berjalan aman (test pakai port 0), tetapi general rate limiter juga berlaku untuk request test — jaga jumlah request test tetap rendah.

## Deploy

- `render.yaml` (Render Blueprint): build `npm install`, start `npm run seed && npm start` — seed dijalankan tiap deploy (idempotent, jadi aman). Penyimpanan free-tier Render bersifat sementara; DB ter-reset saat restart.
- JWT secret dibuat otomatis oleh Render (`generateValue: true`).

## Artefak repo yang diabaikan

- `LYNK_LISTING.md` dan `~$NK_LISTING.md` adalah materi penjualan/pemasaran untuk listing marketplace, bukan dokumentasi proyek. Jangan jadikan sumber kebenaran. File `~$...` adalah artefak kunci Word dan tidak boleh di-commit.
- `docs/postman_collection.json` adalah koleksi Postman siap import.
