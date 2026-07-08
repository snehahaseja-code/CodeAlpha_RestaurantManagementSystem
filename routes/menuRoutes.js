const express = require('express');
const router = express.Router();

const {
  getMenu,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require('../controllers/menuController');
const { protect } = require('../middleware/authMiddleware');
const { menuValidationRules, validate } = require('../middleware/validators');

// Public: anyone can browse the menu
router.get('/', getMenu);

// Admin-only: create, update, delete menu items
router.post('/', protect, menuValidationRules, validate, createMenuItem);
router.put('/:id', protect, updateMenuItem);
router.delete('/:id', protect, deleteMenuItem);

module.exports = router;
