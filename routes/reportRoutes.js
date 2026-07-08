const express = require('express');
const router = express.Router();

const { getDailySales } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

// Admin-only sales reporting
router.get('/daily-sales', protect, getDailySales);

module.exports = router;
