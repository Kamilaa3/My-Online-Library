const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const { auth } = require('../middleware/auth');
// All routes here require authentication (JWT)

// @route POST /api/books
// @desc Create a new book
router.post('/', auth, bookController.createBook);

// @route GET /api/books
// @desc Get all books for the logged-in user
router.get('/', auth, bookController.getBooks);

// @route PUT /api/books/:id
// @desc Update a specific book (must belong to user)
router.put('/:id', auth, bookController.updateBook);

// @route DELETE /api/books/:id
// @desc Delete a specific book (must belong to user)
router.delete('/:id', auth, bookController.deleteBook);

module.exports = router;