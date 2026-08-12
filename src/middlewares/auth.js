const db = require('../config/db');
const { verifyAccessToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(
      ApiError.unauthorized(
        'Token tidak ditemukan. Gunakan header: Authorization: Bearer <token>'
      )
    );
  }

  try {
    const payload = verifyAccessToken(token);
    const user = db
      .prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?')
      .get(payload.sub);

    if (!user) {
      return next(ApiError.unauthorized('User tidak ditemukan'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(ApiError.unauthorized('Token tidak valid atau sudah kadaluarsa'));
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Anda harus login terlebih dahulu'));
    }
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden('Akses ditolak: tidak memiliki izin'));
    }
    return next();
  };
}

module.exports = { authenticate, authorize };
