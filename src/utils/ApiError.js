class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }

  static badRequest(message, details) {
    return new ApiError(400, message || 'Permintaan tidak valid', details);
  }

  static unauthorized(message) {
    return new ApiError(401, message || 'Anda belum terautentikasi');
  }

  static forbidden(message) {
    return new ApiError(403, message || 'Akses ditolak');
  }

  static notFound(message) {
    return new ApiError(404, message || 'Data tidak ditemukan');
  }

  static conflict(message) {
    return new ApiError(409, message || 'Terjadi konflik data');
  }
}

module.exports = ApiError;
