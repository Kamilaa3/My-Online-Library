const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { auth } = require('../middleware/auth'); 

router.get('/query', auth, aiController.handleAiQuery); 

module.exports = router;