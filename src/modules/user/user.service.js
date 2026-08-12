const db = require('../../config/db');

const findByIdStmt = db.prepare(
  'SELECT id, name, email, role, created_at FROM users WHERE id = ?'
);
const listStmt = db.prepare(
  'SELECT id, name, email, role, created_at FROM users ORDER BY id ASC'
);

function getMe(userId) {
  const user = findByIdStmt.get(userId);
  return user;
}

function listUsers() {
  return listStmt.all();
}

module.exports = { getMe, listUsers };
