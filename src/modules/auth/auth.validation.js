const { body } = require('express-validator');

const registerRules = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Nama minimal 2 karakter dan maksimal 100 karakter'),
  body('email').isEmail().withMessage('Format email tidak valid'),
  body('password')
    .isLength({ min: 8, max: 100 })
    .withMessage('Password minimal 8 karakter dan maksimal 100 karakter')
    .matches(/[a-zA-Z]/)
    .withMessage('Password harus mengandung huruf')
    .matches(/[0-9]/)
    .withMessage('Password harus mengandung angka'),
];

const loginRules = [
  body('email').isEmail().withMessage('Format email tidak valid'),
  body('password').notEmpty().withMessage('Password wajib diisi'),
];

const refreshRules = [
  body('refreshToken').isString().notEmpty().withMessage('refreshToken wajib diisi'),
];

const logoutRules = [
  body('refreshToken').isString().notEmpty().withMessage('refreshToken wajib diisi'),
];

const changePasswordRules = [
  body('oldPassword').notEmpty().withMessage('Password lama wajib diisi'),
  body('newPassword')
    .isLength({ min: 8, max: 100 })
    .withMessage('Password baru minimal 8 karakter dan maksimal 100 karakter')
    .matches(/[a-zA-Z]/)
    .withMessage('Password baru harus mengandung huruf')
    .matches(/[0-9]/)
    .withMessage('Password baru harus mengandung angka'),
];

module.exports = {
  registerRules,
  loginRules,
  refreshRules,
  logoutRules,
  changePasswordRules,
};
