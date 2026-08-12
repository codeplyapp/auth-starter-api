const express = require('express');
const { authenticate, authorize } = require('../../middlewares/auth');
const userController = require('./user.controller');

const router = express.Router();

/**
 * @openapi
 * /api/users/me:
 *   get:
 *     tags: [User]
 *     summary: Menampilkan profil user yang sedang login
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Data profil user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserResponse'
 *       401:
 *         description: Belum terautentikasi
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/me', authenticate, userController.getMe);

/**
 * @openapi
 * /api/users:
 *   get:
 *     tags: [User]
 *     summary: Menampilkan semua user (khusus admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Daftar user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     users:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/User'
 *       403:
 *         description: Tidak memiliki izin
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/', authenticate, authorize('admin'), userController.listUsers);

module.exports = router;
