const express = require('express');
const router = express.Router();

const { getTables, createTable } = require('../controllers/tableController');
const { protect } = require('../middleware/authMiddleware');
const { tableValidationRules, validate } = require('../middleware/validators');

// Public: anyone can view tables (e.g. to pick one for a reservation)
router.get('/', getTables);

// Admin-only: add new tables
router.post('/', protect, tableValidationRules, validate, createTable);

module.exports = router;
