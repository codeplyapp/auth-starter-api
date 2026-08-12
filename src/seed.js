const bcrypt = require('bcryptjs');
const db = require('./config/db');

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'admin123456';
const ADMIN_NAME = process.env.SEED_ADMIN_NAME || 'Admin';

if (
  process.env.NODE_ENV === 'production' &&
  (!process.env.SEED_ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD === 'admin123456')
) {
  console.error('[seed] Gagal: di NODE_ENV=production, SEED_ADMIN_PASSWORD WAJIB diset dan tidak boleh nilai default.');
  console.error('[seed] Set SEED_ADMIN_PASSWORD (dan opsional SEED_ADMIN_EMAIL) lewat environment. Lihat render.yaml / .env.example.');
  process.exit(1);
}

async function seed() {
  const existing = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get(ADMIN_EMAIL);

  if (existing) {
    console.log(`[seed] User admin sudah ada: ${ADMIN_EMAIL}`);
    return;
  }

  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);
  db.prepare(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)'
  ).run(ADMIN_NAME, ADMIN_EMAIL, hashedPassword, 'admin');

  console.log('[seed] User admin berhasil dibuat:');
  console.log(`  Email    : ${ADMIN_EMAIL}`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`  Password : ${ADMIN_PASSWORD}`);
  }
  console.log('  Role     : admin');
  if (process.env.NODE_ENV === 'production') {
    console.log('  Password : diambil dari SEED_ADMIN_PASSWORD (jangan dibagikan)');
  } else {
    console.log('JANGAN LUPA ganti password setelah login pertama!');
  }
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[seed] Gagal:', err);
    process.exit(1);
  });
