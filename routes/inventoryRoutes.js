const express = require('express');
const router = express.Router();

const {
  getInventory,
  updateInventory,
  getLowStock,
} = require('../controllers/inventoryController');
const { protect } = require('../middleware/authMiddleware');
const { inventoryUpdateRules, validate } = require('../middleware/validators');

// All inventory routes are admin-only
router.get('/', protect, getInventory);

// NOTE: /low-stock must be declared BEFORE /:id,
// otherwise Express would treat "low-stock" as an :id parameter
router.get('/low-stock', protect, getLowStock);

router.put('/:id', protect, inventoryUpdateRules, validate, updateInventory);

module.exports = router;
