const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// @route POST /api/users/register
// @desc Register user
router.post('/register', userController.registerUser);

// @route POST /api/users/login
// @desc Authenticate user & get token
router.post('/login', userController.loginUser);

module.exports = router;