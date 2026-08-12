const userService = require('./user.service');
const asyncHandler = require('../../utils/asyncHandler');

const getMe = asyncHandler(async (req, res) => {
  const user = userService.getMe(req.user.id);
  res.json({ success: true, data: { user } });
});

const listUsers = asyncHandler(async (req, res) => {
  const users = userService.listUsers();
  res.json({ success: true, data: { users } });
});

module.exports = { getMe, listUsers };
