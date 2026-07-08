const express = require('express');
const router = express.Router();

const { createOrder, getOrders, updateOrder } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { orderValidationRules, validate } = require('../middleware/validators');

// Public: place an order (e.g. from a waiter tablet / kiosk)
router.post('/', orderValidationRules, validate, createOrder);

// Admin-only: view and update orders
router.get('/', protect, getOrders);
router.put('/:id', protect, updateOrder);

module.exports = router;
