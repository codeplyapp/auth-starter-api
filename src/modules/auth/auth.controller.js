const authService = require('./auth.service');
const asyncHandler = require('../../utils/asyncHandler');

const register = asyncHandler(async (req, res) => {
  const { user, tokens } = await authService.register(req.body);
  res.status(201).json({
    success: true,
    message: 'Registrasi berhasil',
    data: { user, tokens },
  });
});

const login = asyncHandler(async (req, res) => {
  const { user, tokens } = await authService.login(req.body);
  res.json({
    success: true,
    message: 'Login berhasil',
    data: { user, tokens },
  });
});

const refresh = asyncHandler(async (req, res) => {
  const { user, tokens } = await authService.refresh(req.body.refreshToken);
  res.json({
    success: true,
    message: 'Token berhasil diperbarui',
    data: { user, tokens },
  });
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.body.refreshToken);
  res.json({ success: true, message: 'Logout berhasil' });
});

const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.id, req.body);
  res.json({ success: true, message: 'Password berhasil diganti' });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  changePassword,
};
