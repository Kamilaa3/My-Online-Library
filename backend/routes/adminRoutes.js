const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { auth, admin } = require('../middleware/auth');

// All routes here require both authentication AND admin role

// @route GET /api/admin/users
// @desc Get all users (Admin only)
router.get('/users', auth, admin, adminController.getAllUsers);

// @route DELETE /api/admin/users/:id
// @desc Delete a user (Admin only)
router.delete('/users/:id', auth, admin, adminController.deleteUser);

// @route GET /api/admin/books
// @desc Get all books across all users (Admin only)
router.get('/books', auth, admin, adminController.getAllBooks); 

module.exports = router;